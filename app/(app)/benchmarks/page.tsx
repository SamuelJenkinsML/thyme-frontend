"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Gauge,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Cloud,
  Laptop,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { fetchBenchmarks } from "@/lib/api/benchmarks";
import type { BenchmarkRunSummary } from "@/lib/types";

function readP50(run: BenchmarkRunSummary): number | null {
  return (
    run.metrics["during_feed.read.p50_ms"] ??
    run.metrics["during_feed.read.get.p50_ms"] ??
    null
  );
}

function readP99(run: BenchmarkRunSummary): number | null {
  return (
    run.metrics["during_feed.read.p99_ms"] ??
    run.metrics["during_feed.read.get.p99_ms"] ??
    null
  );
}

function formatMs(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return "—";
  return `${val.toFixed(2)} ms`;
}

function formatMiB(bytes: number | undefined): string {
  if (!bytes || !Number.isFinite(bytes)) return "—";
  return `${(bytes / (1024 * 1024)).toFixed(0)} MiB`;
}

function LatencyTrendSvg({ runs }: { runs: BenchmarkRunSummary[] }) {
  const points = useMemo(() => {
    return [...runs]
      .reverse()
      .map((r) => ({
        id: r.id,
        label: `${r.workload}/${r.profile}`,
        p50: readP50(r),
        p99: readP99(r),
        ts: r.timestamp,
      }))
      .filter((p) => p.p99 !== null || p.p50 !== null)
      .slice(-30);
  }, [runs]);

  if (points.length < 2) return null;

  const w = 680;
  const h = 190;
  const pad = { top: 16, right: 20, bottom: 26, left: 48 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const maxVal = Math.max(
    1,
    ...points.flatMap((p) => [p.p99 ?? 0, p.p50 ?? 0]),
  );

  const xAt = (i: number) =>
    pad.left + (i / Math.max(1, points.length - 1)) * plotW;
  const yAt = (v: number) => pad.top + (1 - v / maxVal) * plotH;

  const p99Line = points
    .map((p, i) => (p.p99 !== null ? `${xAt(i).toFixed(1)},${yAt(p.p99).toFixed(1)}` : null))
    .filter(Boolean)
    .join(" ");
  const p50Line = points
    .map((p, i) => (p.p50 !== null ? `${xAt(i).toFixed(1)},${yAt(p.p50).toFixed(1)}` : null))
    .filter(Boolean)
    .join(" ");

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base">
          Read latency trend (last {points.length} matching runs)
        </CardTitle>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            p99
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            p50
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <svg
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label="Benchmark read latency trend"
          className="w-full h-auto max-h-[210px]"
        >
          {[0, 0.5, 1].map((frac) => {
            const v = maxVal * frac;
            return (
              <g key={frac}>
                <line
                  x1={pad.left}
                  y1={yAt(v)}
                  x2={pad.left + plotW}
                  y2={yAt(v)}
                  stroke="currentColor"
                  strokeOpacity={0.12}
                />
                <text
                  x={pad.left - 8}
                  y={yAt(v) + 4}
                  textAnchor="end"
                  fontSize={10}
                  fill="currentColor"
                  fillOpacity={0.65}
                >
                  {v.toFixed(1)}ms
                </text>
              </g>
            );
          })}
          {p99Line && (
            <polyline
              fill="none"
              stroke="#fbbf24"
              strokeWidth={2}
              points={p99Line}
            />
          )}
          {p50Line && (
            <polyline
              fill="none"
              stroke="#34d399"
              strokeWidth={2}
              points={p50Line}
            />
          )}
          {points.map((p, i) =>
            p.p99 !== null ? (
              <circle
                key={p.id}
                cx={xAt(i)}
                cy={yAt(p.p99)}
                r={3}
                fill="#fbbf24"
              >
                <title>
                  {`${p.label} (${p.ts}): p99=${p.p99.toFixed(2)}ms, p50=${p.p50?.toFixed(2) ?? "—"}ms`}
                </title>
              </circle>
            ) : null,
          )}
        </svg>
      </CardContent>
    </Card>
  );
}

export default function BenchmarksPage() {
  const [target, setTarget] = useState<"all" | "local" | "aws">("all");
  const [workload, setWorkload] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["benchmarks", target, workload],
    queryFn: () =>
      fetchBenchmarks({
        target,
        workload: workload || undefined,
        limit: 120,
      }),
  });

  const runs = useMemo(() => data?.runs ?? [], [data]);
  const workloads = useMemo(
    () => Array.from(new Set(runs.map((r) => r.workload))).sort(),
    [runs],
  );

  const selectedRun = useMemo(() => {
    if (!runs.length) return null;
    if (selectedId) {
      const found = runs.find((r) => r.id === selectedId);
      if (found) return found;
    }
    return runs[0];
  }, [runs, selectedId]);

  const summary = useMemo(() => {
    const total = runs.length;
    const passed = runs.filter((r) => r.passed).length;
    const awsCount = runs.filter((r) => r.target === "aws").length;
    const latestP99 = runs.map(readP99).find((v) => v !== null) ?? null;
    return {
      total,
      passRate: total > 0 ? (passed / total) * 100 : 0,
      awsCount,
      localCount: total - awsCount,
      latestP99,
    };
  }, [runs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Benchmarks</h1>
          <p className="text-sm text-muted-foreground">
            Review local and AWS benchmark runs, exactness checks, and latency trends.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>Could not load benchmark runs.</span>
        </div>
      )}

      {data && !data.enabled ? (
        <EmptyState
          icon={Gauge}
          title="Benchmark directory not configured"
          description={
            data.message ??
            "Set THYME_BENCH_RUNS_DIR to inspect benchmark run files."
          }
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground">Total runs loaded</p>
                <p className="text-2xl font-bold tabular-nums">{summary.total}</p>
                <p className="text-xs text-muted-foreground">
                  {summary.awsCount} AWS · {summary.localCount} local
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground">Pass rate</p>
                <p className="text-2xl font-bold tabular-nums">
                  {summary.passRate.toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground">
                  Zero mismatches, alerts, and errors
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground">Latest read p99</p>
                <p className="text-2xl font-bold tabular-nums">
                  {formatMs(summary.latestP99)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground">Run source</p>
                <p className="text-sm font-mono font-semibold mt-1">
                  {data?.runsDirLabel ?? "bench/runs"}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-md border border-border overflow-hidden text-xs">
              {(["all", "aws", "local"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTarget(t)}
                  className={`px-3 py-1.5 uppercase cursor-pointer transition-colors ${
                    target === t
                      ? "bg-thyme-leaf/20 text-thyme-leaf font-medium"
                      : "text-muted-foreground hover:bg-accent/50"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by workload"
              value={workload}
              onChange={(e) => setWorkload(e.target.value)}
              className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
            >
              <option value="">All workloads</option>
              {workloads.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          {isLoading ? (
            <Skeleton className="h-64 w-full rounded-lg" />
          ) : runs.length === 0 ? (
            <EmptyState
              icon={Gauge}
              title="No benchmark runs found"
              description="Run make bench-local PROFILE=smoke WORKLOAD=payments to record a local benchmark run."
            />
          ) : (
            <>
              <LatencyTrendSvg runs={runs} />

              <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Run history</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 overflow-x-auto max-h-[520px]">
                    <table className="w-full text-xs">
                      <thead className="sticky top-0 bg-card border-b border-border text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium">Run</th>
                          <th className="px-2 py-2 text-left font-medium">Env</th>
                          <th className="px-2 py-2 text-left font-medium">Status</th>
                          <th className="px-2 py-2 text-right font-medium">p50</th>
                          <th className="px-2 py-2 text-right font-medium">p99</th>
                          <th className="px-3 py-2 text-right font-medium">SHA</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {runs.map((run) => {
                          const isSelected = selectedRun?.id === run.id;
                          return (
                            <tr
                              key={run.id}
                              onClick={() => setSelectedId(run.id)}
                              className={`cursor-pointer transition-colors ${
                                isSelected ? "bg-thyme-leaf/10" : "hover:bg-accent/30"
                              }`}
                            >
                              <td className="px-3 py-2">
                                <div className="font-medium">
                                  {run.workload}{" "}
                                  <span className="text-muted-foreground font-mono">
                                    {run.profile}
                                  </span>
                                </div>
                                <div className="text-[11px] font-mono text-muted-foreground">
                                  {run.timestamp
                                    ? new Date(run.timestamp).toLocaleString()
                                    : run.filename}
                                </div>
                              </td>
                              <td className="px-2 py-2">
                                <Badge variant="outline" className="gap-1">
                                  {run.target === "aws" ? (
                                    <Cloud className="h-3 w-3" />
                                  ) : (
                                    <Laptop className="h-3 w-3" />
                                  )}
                                  {run.target}
                                </Badge>
                              </td>
                              <td className="px-2 py-2">
                                {run.passed ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-400">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    pass
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-red-400">
                                    <XCircle className="h-3.5 w-3.5" />
                                    fail
                                  </span>
                                )}
                              </td>
                              <td className="px-2 py-2 text-right font-mono tabular-nums">
                                {formatMs(readP50(run))}
                              </td>
                              <td className="px-2 py-2 text-right font-mono tabular-nums">
                                {formatMs(readP99(run))}
                              </td>
                              <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                                {run.gitSha || "—"}
                                {run.gitDirty ? "*" : ""}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>

                {selectedRun && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">
                        {selectedRun.workload} · {selectedRun.profile}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-xs">
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Checks</p>
                        {selectedRun.checks.length === 0 ? (
                          <p className="text-muted-foreground">No checks recorded.</p>
                        ) : (
                          <ul className="space-y-1">
                            {selectedRun.checks.map((chk) => (
                              <li
                                key={chk.name}
                                className="flex items-center justify-between rounded border border-border/60 px-2.5 py-1.5"
                              >
                                <span className="font-mono">{chk.name}</span>
                                <span
                                  className={
                                    chk.mismatches === 0
                                      ? "text-emerald-400 tabular-nums"
                                      : "text-red-400 font-semibold tabular-nums"
                                  }
                                >
                                  {chk.mismatches} / {chk.compared} mismatches
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="space-y-1">
                        <p className="text-muted-foreground">Key metrics</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="rounded border border-border/60 p-2">
                            <p className="text-[11px] text-muted-foreground">Read p50 / p99</p>
                            <p className="font-mono font-medium">
                              {formatMs(readP50(selectedRun))} / {formatMs(readP99(selectedRun))}
                            </p>
                          </div>
                          <div className="rounded border border-border/60 p-2">
                            <p className="text-[11px] text-muted-foreground">Feed duration</p>
                            <p className="font-mono font-medium">
                              {selectedRun.metrics["feed.seconds"] != null
                                ? `${selectedRun.metrics["feed.seconds"].toFixed(1)}s`
                                : "—"}
                            </p>
                          </div>
                          <div className="rounded border border-border/60 p-2">
                            <p className="text-[11px] text-muted-foreground">Engine peak RSS</p>
                            <p className="font-mono font-medium">
                              {formatMiB(selectedRun.metrics["engine.rss_peak_bytes"])}
                            </p>
                          </div>
                          <div className="rounded border border-border/60 p-2">
                            <p className="text-[11px] text-muted-foreground">Reads issued</p>
                            <p className="font-mono font-medium">
                              {selectedRun.metrics["during_feed.read.issued"] != null
                                ? selectedRun.metrics["during_feed.read.issued"].toLocaleString()
                                : "—"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {selectedRun.host.nodes && (
                        <div className="space-y-1">
                          <p className="text-muted-foreground">
                            AWS nodes ({selectedRun.host.region ?? "aws"})
                          </p>
                          <ul className="space-y-1">
                            {Object.entries(selectedRun.host.nodes).map(([role, spec]) => (
                              <li
                                key={role}
                                className="flex items-center justify-between rounded border border-border/60 px-2.5 py-1 font-mono"
                              >
                                <span>{role}</span>
                                <span className="text-muted-foreground">
                                  {spec.count ?? 1}x {spec.instance_type ?? "unknown"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {(selectedRun.alertsFired.length > 0 ||
                        selectedRun.errors.length > 0) && (
                        <div className="rounded border border-destructive/40 bg-destructive/10 p-2.5 space-y-1 text-destructive">
                          <p className="font-medium">Alerts &amp; errors</p>
                          {selectedRun.alertsFired.map((a, idx) => (
                            <p key={`a-${idx}`} className="font-mono">
                              Alert: {a}
                            </p>
                          ))}
                          {selectedRun.errors.map((e, idx) => (
                            <p key={`e-${idx}`} className="font-mono">
                              Error: {e}
                            </p>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
