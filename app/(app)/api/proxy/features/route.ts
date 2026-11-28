import { NextRequest } from "next/server";
import { ensureAuthed, safeProxyFetch } from "@/lib/api/proxy-utils";

export async function GET(req: NextRequest) {
  const unauthorized = await ensureAuthed();
  if (unauthorized) return unauthorized;

  const base = process.env.QUERY_SERVER_URL ?? "http://localhost:8081";
  const search = req.nextUrl.searchParams.toString();
  const suffix = search ? `?${search}` : "";
  return safeProxyFetch(`${base}/features${suffix}`);
}
