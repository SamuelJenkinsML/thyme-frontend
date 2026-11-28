import { NextRequest, NextResponse } from "next/server";
import {
  ensureAuthed,
  safeProxyFetch,
  SECURITY_HEADERS,
  validatePathSegments,
} from "@/lib/api/proxy-utils";

function upstream(path: string[] | undefined, search: string): string {
  const base = process.env.QUERY_SERVER_URL ?? "http://localhost:8081";
  const tail =
    path && path.length > 0
      ? `/${path.map((s) => encodeURIComponent(s)).join("/")}`
      : "";
  return `${base}/query-runs${tail}${search}`;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const unauthorized = await ensureAuthed();
  if (unauthorized) return unauthorized;
  const { path } = await params;
  if (!validatePathSegments(path)) {
    return NextResponse.json(
      { error: "Invalid path." },
      { status: 400, headers: SECURITY_HEADERS },
    );
  }
  return safeProxyFetch(upstream(path, req.nextUrl.search));
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const unauthorized = await ensureAuthed();
  if (unauthorized) return unauthorized;
  const { path } = await params;
  if (!validatePathSegments(path)) {
    return NextResponse.json(
      { error: "Invalid path." },
      { status: 400, headers: SECURITY_HEADERS },
    );
  }
  const body = await req.text();
  return safeProxyFetch(upstream(path, req.nextUrl.search), {
    method: "POST",
    body: body || undefined,
    contentType: req.headers.get("content-type") ?? "application/json",
  });
}
