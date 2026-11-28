import { NextResponse } from "next/server";
import { ensureAuthed, SECURITY_HEADERS } from "@/lib/api/proxy-utils";
import {
  aggregateMetricsByName,
  parsePrometheusText,
} from "@/lib/api/metrics";
import type { LiveMetricsResponse, ServiceMetricsSnapshot } from "@/lib/types";

interface ScrapeTarget {
  service: string;
  url: string;
}

// Allowlisted service targets configured purely via server-side environment
// variables — no user-supplied host or path is ever fetched.
function configuredTargets(): ScrapeTarget[] {
  const targets: ScrapeTarget[] = [
    {
      service: "query-server",
      url: `${process.env.QUERY_SERVER_URL ?? "http://localhost:8081"}/metrics`,
    },
    {
      service: "definition-service",
      url: `${process.env.DEFINITION_SERVICE_URL ?? "http://localhost:8080"}/metrics`,
    },
  ];
  if (process.env.ENGINE_METRICS_URL) {
    targets.push({ service: "engine", url: process.env.ENGINE_METRICS_URL });
  }
  if (process.env.OFFLINE_SINK_METRICS_URL) {
    targets.push({
      service: "offline-sink",
      url: process.env.OFFLINE_SINK_METRICS_URL,
    });
  }
  return targets;
}

const INTERESTING_PREFIXES = [
  "thyme_decision_",
  "thyme_query_",
  "thyme_pit_",
  "thyme_commit_",
  "thyme_events_",
  "thyme_engine_",
  "thyme_offline_",
];

async function scrapeTarget(target: ScrapeTarget): Promise<ServiceMetricsSnapshot> {
  const scrapedAt = new Date().toISOString();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4_000);
  try {
    const res = await fetch(target.url, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) {
      return {
        service: target.service,
        reachable: false,
        scrapedAt,
        error: `HTTP ${res.status}`,
        metrics: {},
        series: [],
      };
    }
    const text = await res.text();
    const parsed = parsePrometheusText(text);
    const filtered = parsed.filter(
      (s) =>
        !s.name.endsWith("_bucket") &&
        INTERESTING_PREFIXES.some((p) => s.name.startsWith(p)),
    );
    return {
      service: target.service,
      reachable: true,
      scrapedAt,
      metrics: aggregateMetricsByName(filtered),
      series: filtered.slice(0, 200),
    };
  } catch {
    return {
      service: target.service,
      reachable: false,
      scrapedAt,
      error: "Service unreachable",
      metrics: {},
      series: [],
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function GET() {
  const unauthorized = await ensureAuthed();
  if (unauthorized) return unauthorized;

  const scrapedAt = new Date().toISOString();
  const services = await Promise.all(configuredTargets().map(scrapeTarget));
  const payload: LiveMetricsResponse = { scrapedAt, services };
  return NextResponse.json(payload, { headers: SECURITY_HEADERS });
}
