import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { ensureAuthed, SECURITY_HEADERS } from "@/lib/api/proxy-utils";
import type {
  BenchmarkCheck,
  BenchmarkRunSummary,
  BenchmarksResponse,
} from "@/lib/types";

const MAX_FILES_PER_DIR = 120;
const FILENAME_RE = /^(\d{8}T\d{6}Z)-([a-z0-9_]+)-(.+)\.json$/i;

function resolveRunsRoot(): { root: string; label: string } | null {
  const configured = process.env.THYME_BENCH_RUNS_DIR?.trim();
  if (configured) {
    return {
      root: path.resolve(configured),
      label: path.basename(path.resolve(configured)),
    };
  }
  // In production, do not implicitly read sibling directories from disk unless
  // an operator explicitly sets THYME_BENCH_RUNS_DIR.
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  const sibling = path.resolve(process.cwd(), "..", "thyme", "bench", "runs");
  return { root: sibling, label: "bench/runs" };
}

function parseTimestampFromFilename(raw: string): string {
  // 20261126T153619Z -> 2026-11-26T15:36:19Z
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/i.exec(raw);
  if (!m) return raw;
  return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`;
}

function isContainedIn(root: string, candidate: string): boolean {
  const resolvedRoot = path.resolve(root);
  const resolvedCandidate = path.resolve(candidate);
  return (
    resolvedCandidate === resolvedRoot ||
    resolvedCandidate.startsWith(resolvedRoot + path.sep)
  );
}

async function readRunFile(
  root: string,
  filePath: string,
  target: "local" | "aws",
): Promise<BenchmarkRunSummary | null> {
  if (!isContainedIn(root, filePath)) return null;
  const filename = path.basename(filePath);
  if (!filename.endsWith(".json")) return null;

  try {
    const raw = await fs.readFile(filePath, "utf8");
    const data = JSON.parse(raw) as Record<string, unknown>;
    const match = FILENAME_RE.exec(filename);

    const timestamp =
      typeof data.started_at === "string"
        ? data.started_at
        : match
          ? parseTimestampFromFilename(match[1])
          : typeof data.anchor === "string"
            ? data.anchor
            : "";
    const workload =
      typeof data.workload === "string"
        ? data.workload
        : match?.[2] ?? "unknown";
    const profile =
      typeof data.profile === "string"
        ? data.profile
        : match?.[3] ?? "unknown";

    const checks: BenchmarkCheck[] = Array.isArray(data.checks)
      ? data.checks
          .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === "object"))
          .map((c) => ({
            name: String(c.name ?? "check"),
            compared: Number(c.compared ?? 0),
            mismatches: Number(c.mismatches ?? 0),
          }))
      : [];

    const alertsFired = Array.isArray(data.alerts_fired)
      ? data.alerts_fired.map((a) => (typeof a === "string" ? a : JSON.stringify(a)))
      : [];
    const errors = Array.isArray(data.errors)
      ? data.errors.map((e) => (typeof e === "string" ? e : JSON.stringify(e)))
      : [];

    const rawMetrics =
      data.metrics && typeof data.metrics === "object"
        ? (data.metrics as Record<string, unknown>)
        : {};
    const metrics: Record<string, number> = {};
    for (const [k, v] of Object.entries(rawMetrics)) {
      if (typeof v === "number" && Number.isFinite(v)) {
        metrics[k] = v;
      }
    }

    const git =
      data.git && typeof data.git === "object"
        ? (data.git as { sha?: string; dirty?: boolean })
        : {};
    const host =
      data.host && typeof data.host === "object"
        ? (data.host as BenchmarkRunSummary["host"])
        : {};

    const passed =
      errors.length === 0 &&
      alertsFired.length === 0 &&
      checks.every((c) => c.mismatches === 0);

    return {
      id: `${target}:${filename}`,
      filename,
      target: host.target === "aws" ? "aws" : target,
      timestamp,
      workload,
      profile,
      gitSha: String(git.sha ?? "").slice(0, 10),
      gitDirty: Boolean(git.dirty),
      passed,
      alertsFired,
      errors,
      checks,
      metrics,
      host,
    };
  } catch {
    return null;
  }
}

async function scanDirectory(
  root: string,
  dir: string,
  target: "local" | "aws",
): Promise<BenchmarkRunSummary[]> {
  if (!isContainedIn(root, dir)) return [];
  let entries: string[];
  try {
    entries = await fs.readdir(dir);
  } catch {
    return [];
  }
  const jsonFiles = entries
    .filter((f) => f.endsWith(".json") && !f.startsWith("."))
    .sort()
    .reverse()
    .slice(0, MAX_FILES_PER_DIR);

  const parsed = await Promise.all(
    jsonFiles.map((file) => readRunFile(root, path.join(dir, file), target)),
  );
  return parsed.filter((r): r is BenchmarkRunSummary => r !== null);
}

export async function GET(req: NextRequest) {
  const unauthorized = await ensureAuthed();
  if (unauthorized) return unauthorized;

  const resolved = resolveRunsRoot();
  if (!resolved) {
    const body: BenchmarksResponse = {
      enabled: false,
      runsDirLabel: "not configured",
      runs: [],
      message:
        "Set THYME_BENCH_RUNS_DIR to a benchmark runs directory to inspect benchmark history.",
    };
    return NextResponse.json(body, { headers: SECURITY_HEADERS });
  }

  const targetFilter = req.nextUrl.searchParams.get("target");
  const workloadFilter = req.nextUrl.searchParams.get("workload")?.trim();
  const limitParam = Number(req.nextUrl.searchParams.get("limit") ?? "100");
  const limit = Number.isFinite(limitParam)
    ? Math.max(1, Math.min(200, Math.floor(limitParam)))
    : 100;

  const [localRuns, awsRuns] = await Promise.all([
    targetFilter === "aws"
      ? Promise.resolve([])
      : scanDirectory(resolved.root, resolved.root, "local"),
    targetFilter === "local"
      ? Promise.resolve([])
      : scanDirectory(resolved.root, path.join(resolved.root, "aws"), "aws"),
  ]);

  let runs = [...localRuns, ...awsRuns];
  if (workloadFilter) {
    runs = runs.filter((r) => r.workload === workloadFilter);
  }
  runs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  runs = runs.slice(0, limit);

  const payload: BenchmarksResponse = {
    enabled: true,
    runsDirLabel: resolved.label,
    runs,
  };
  return NextResponse.json(payload, { headers: SECURITY_HEADERS });
}
