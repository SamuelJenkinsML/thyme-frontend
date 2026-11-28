import { NextRequest, NextResponse } from "next/server";
import {
  ensureAuthed,
  safeProxyFetch,
  SECURITY_HEADERS,
  validatePathSegments,
} from "@/lib/api/proxy-utils";

/**
 * Only read endpoints and non-mutating backtest replay are exposed to the
 * browser. Administrative erasure (`/decisions/erase`) stays CLI/server-only.
 */
function isAllowedGetPath(path: string[] | undefined): boolean {
  if (!path || path.length === 0) return true; // GET /decisions
  if (path.length === 1) {
    // GET /decisions/calibration, /decisions/outcomes, or /decisions/{id}
    return path[0] !== "erase" && path[0] !== "backtest";
  }
  if (path.length === 2) {
    // GET /decisions/{id}/outcomes
    return path[0] !== "erase" && path[1] === "outcomes";
  }
  return false;
}

function isAllowedPostPath(path: string[] | undefined): boolean {
  return Boolean(path && path.length === 1 && path[0] === "backtest");
}

function upstreamUrl(path: string[] | undefined, search: string): string {
  const base = process.env.QUERY_SERVER_URL ?? "http://localhost:8081";
  const tail =
    path && path.length > 0
      ? `/${path.map((s) => encodeURIComponent(s)).join("/")}`
      : "";
  return `${base}/decisions${tail}${search}`;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const unauthorized = await ensureAuthed();
  if (unauthorized) return unauthorized;

  const { path } = await params;
  if (!validatePathSegments(path) || !isAllowedGetPath(path)) {
    return NextResponse.json(
      { error: "Unsupported decisions route." },
      { status: 400, headers: SECURITY_HEADERS },
    );
  }

  return safeProxyFetch(upstreamUrl(path, req.nextUrl.search));
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const unauthorized = await ensureAuthed();
  if (unauthorized) return unauthorized;

  const { path } = await params;
  if (!validatePathSegments(path) || !isAllowedPostPath(path)) {
    return NextResponse.json(
      { error: "This decisions action is not allowed from the browser." },
      { status: 403, headers: SECURITY_HEADERS },
    );
  }

  const body = await req.text();
  return safeProxyFetch(upstreamUrl(path, req.nextUrl.search), {
    method: "POST",
    body: body || undefined,
    contentType: req.headers.get("content-type") ?? "application/json",
    timeoutMs: 60_000,
  });
}
