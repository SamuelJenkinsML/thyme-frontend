import type { LiveMetricsResponse } from "@/lib/types";

export interface ParsedMetricSample {
  name: string;
  labels: Record<string, string>;
  value: number;
}

const SAMPLE_LINE =
  /^([a-zA-Z_:][a-zA-Z0-9_:]*)(?:\{([^}]*)\})?\s+([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|[+-]?Inf|NaN)(?:\s+\d+)?$/;
const LABEL_PAIR = /([a-zA-Z_][a-zA-Z0-9_]*)="((?:\\.|[^"\\])*)"/g;

/**
 * Parse Prometheus text exposition format into typed numeric samples without
 * executing or trusting arbitrary markup.
 */
export function parsePrometheusText(text: string): ParsedMetricSample[] {
  const samples: ParsedMetricSample[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = SAMPLE_LINE.exec(line);
    if (!match) continue;
    const [, name, rawLabels, rawValue] = match;
    const value = Number(rawValue);
    if (!Number.isFinite(value)) continue;
    const labels: Record<string, string> = {};
    if (rawLabels) {
      LABEL_PAIR.lastIndex = 0;
      let pair: RegExpExecArray | null;
      while ((pair = LABEL_PAIR.exec(rawLabels)) !== null) {
        labels[pair[1]] = pair[2].replace(/\\"/g, '"').replace(/\\\\/g, "\\");
      }
    }
    samples.push({ name, labels, value });
  }
  return samples;
}

export function aggregateMetricsByName(
  samples: ParsedMetricSample[],
): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const s of samples) {
    // Histograms carry _bucket/_sum/_count; skip buckets from flat totals to keep payload concise.
    if (s.name.endsWith("_bucket")) continue;
    totals[s.name] = (totals[s.name] ?? 0) + s.value;
  }
  return totals;
}

export async function fetchLiveMetrics(): Promise<LiveMetricsResponse> {
  const res = await fetch("/api/proxy/metrics", { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Could not load live service metrics.");
  }
  return res.json();
}
