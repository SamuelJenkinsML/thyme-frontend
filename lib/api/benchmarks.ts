import type { BenchmarksResponse } from "@/lib/types";

export async function fetchBenchmarks(params?: {
  target?: "all" | "local" | "aws";
  workload?: string;
  limit?: number;
}): Promise<BenchmarksResponse> {
  const qs = new URLSearchParams();
  if (params?.target && params.target !== "all") qs.set("target", params.target);
  if (params?.workload) qs.set("workload", params.workload);
  if (params?.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const res = await fetch(`/api/benchmarks${suffix}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Could not load benchmark runs.");
  }
  return res.json();
}
