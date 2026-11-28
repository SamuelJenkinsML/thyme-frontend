import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { authHeaders } from "@/lib/api/auth";
export { validatePathSegments } from "@/lib/api/path-validation";

export const SECURITY_HEADERS: Record<string, string> = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

export async function ensureAuthed(): Promise<NextResponse | null> {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: SECURITY_HEADERS },
    );
  }
  return null;
}

export async function safeProxyFetch(
  url: string,
  init: {
    method?: string;
    body?: string;
    contentType?: string | null;
    timeoutMs?: number;
  } = {},
): Promise<NextResponse> {
  const headers: Record<string, string> = {
    ...(authHeaders() as Record<string, string>),
  };
  if (init.contentType) {
    headers["content-type"] = init.contentType;
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    init.timeoutMs ?? 20_000,
  );

  try {
    const res = await fetch(url, {
      method: init.method ?? "GET",
      cache: "no-store",
      headers,
      body: init.body,
      signal: controller.signal,
    });
    const text = await res.text();
    const contentType = res.headers.get("content-type") ?? "application/json";
    return new NextResponse(text, {
      status: res.status,
      headers: {
        ...SECURITY_HEADERS,
        "content-type": contentType,
      },
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      {
        error: isAbort
          ? "Upstream service timed out."
          : "Upstream service is unreachable.",
      },
      { status: isAbort ? 504 : 502, headers: SECURITY_HEADERS },
    );
  } finally {
    clearTimeout(timeout);
  }
}
