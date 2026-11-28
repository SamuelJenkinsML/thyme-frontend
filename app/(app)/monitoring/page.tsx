"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, RefreshCw, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GrafanaPanel } from "@/components/grafana/grafana-panel";
import { fetchLiveMetrics } from "@/lib/api/metrics";
import type { ServiceMetricsSnapshot } from "@/lib/types";

interface PanelConfig {
  dashboardUid: string;
  panelId: number;
  title: string;
  height: number;
}

interface Section {
  title: string;
  columns: 2 | 3;
  panels: PanelConfig[];
}

const SECTIONS: Section[] = [
  {
    title: "Golden Signals",
    columns: 3,
    panels: [
      { dashboardUid: "thyme-system-health", panelId: 2, title: "Events/sec", height: 120 },
      { dashboardUid: "thyme-system-health", panelId: 3, title: "Queries/sec", height: 120 },
      { dashboardUid: "thyme-system-health", panelId: 4, title: "Commits/min", height: 120 },
    ],
  },
  {
    title: "Decisions & Calibration",
    columns: 3,
    panels: [
      { dashboardUid: "thyme-decisions", panelId: 1, title: "Decision Volume", height: 160 },
      { dashboardUid: "thyme-decisions", panelId: 2, title: "Fallback Rate", height: 160 },
      { dashboardUid: "thyme-decisions", panelId: 3, title: "Record Drops", height: 160 },
    ],
  },
  {
    title: "Latency (p95)",
    columns: 3,
    panels: [
      { dashboardUid: "thyme-system-health", panelId: 6, title: "p95 Aggregation", height: 120 },
      { dashboardUid: "thyme-system-health", panelId: 7, title: "p95 Query", height: 120 },
      { dashboardUid: "thyme-system-health", panelId: 8, title: "p95 Commit", height: 120 },
    ],
  },
  {
    title: "Throughput & Latency Over Time",
    columns: 2,
    panels: [
      { dashboardUid: "thyme-system-health", panelId: 10, title: "Engine Throughput", height: 300 },
      { dashboardUid: "thyme-system-health", panelId: 11, title: "Query Latency", height: 300 },
    ],
  },
];

const FULL_DASHBOARD_EMBEDS = [
  { uid: "thyme-decisions", title: "Decisions & Calibration Dashboard" },
  { uid: "thyme-query-server", title: "Query Server Performance" },
];

function metricValue(
  services: ServiceMetricsSnapshot[],
  metricName: string,
): number | null {
  let sum = 0;
  let found = false;
  for (const svc of services) {
    if (metricName in svc.metrics) {
      sum += svc.metrics[metricName];
      found = true;
    }
  }
  return found ? sum : null;
}

export default function MonitoringPage() {
  const grafanaUrl = process.env.NEXT_PUBLIC_GRAFANA_URL;
  const { data: live, isFetching, refetch } = useQuery({
    queryKey: ["live-metrics"],
    queryFn: fetchLiveMetrics,
    refetchInterval: 10_000,
  });

  const services = useMemo(() => live?.services ?? [], [live]);

  const kpis = useMemo(() => {
    const decisionsTotal = metricValue(services, "thyme_decision_total");
    const decisionsFallback = metricValue(services, "thyme_decision_fallback_total");
    const recordDrops = metricValue(services, "thyme_decision_record_drop_total");
    const queriesTotal = metricValue(services, "thyme_query_requests_total");
    const pitReads = metricValue(services, "thyme_pit_reads_total");
    const commitsTotal = metricValue(services, "thyme_commit_requests_total");
    const ece = metricValue(services, "thyme_decision_calibration_ece");
    const brier = metricValue(services, "thyme_decision_calibration_brier");
    return {
      decisionsTotal,
      decisionsFallback,
      recordDrops,
      queriesTotal,
      pitReads,
      commitsTotal,
      ece,
      brier,
    };
  }, [services]);

  const allSeries = useMemo(
    () =>
      services.flatMap((svc) =>
        svc.series.map((s) => ({ service: svc.service, ...s })),
      ),
    [services],
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Monitoring</h1>
          <p className="text-sm text-muted-foreground">
            Live Prometheus service telemetry and Grafana dashboards.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            Scrape now
          </Button>
          {grafanaUrl && (
            <a
              href={grafanaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Open Grafana
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Live scrape status & built-in telemetry (works even without Grafana) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Activity className="h-4 w-4 text-thyme-leaf" />
            Live service metrics
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {services.map((svc) => (
              <Badge
                key={svc.service}
                variant="outline"
                className={
                  svc.reachable
                    ? "border-emerald-500/40 text-emerald-300"
                    : "border-red-500/40 text-red-300"
                }
              >
                {svc.service}: {svc.reachable ? "online" : svc.error ?? "offline"}
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">Decisions served</p>
              <p className="text-2xl font-bold tabular-nums">
                {kpis.decisionsTotal !== null ? kpis.decisionsTotal.toLocaleString() : "—"}
              </p>
              <p className="text-xs text-muted-foreground">
                Fallbacks: {kpis.decisionsFallback ?? 0} · Drops: {kpis.recordDrops ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">Calibration (ECE / Brier)</p>
              <p className="text-2xl font-bold tabular-nums">
                {kpis.ece !== null ? kpis.ece.toFixed(3) : "—"}
              </p>
              <p className="text-xs text-muted-foreground">
                Brier: {kpis.brier !== null ? kpis.brier.toFixed(3) : "—"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">Feature queries / PIT reads</p>
              <p className="text-2xl font-bold tabular-nums">
                {kpis.queriesTotal !== null ? kpis.queriesTotal.toLocaleString() : "—"}
              </p>
              <p className="text-xs text-muted-foreground">
                PIT reads: {kpis.pitReads !== null ? kpis.pitReads.toLocaleString() : "—"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">Definition commits</p>
              <p className="text-2xl font-bold tabular-nums">
                {kpis.commitsTotal !== null ? kpis.commitsTotal.toLocaleString() : "—"}
              </p>
              <p className="text-xs text-muted-foreground">
                Updated {live?.scrapedAt ? new Date(live.scrapedAt).toLocaleTimeString() : "—"}
              </p>
            </CardContent>
          </Card>
        </div>

        {allSeries.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">
                Exported Thyme series ({allSeries.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto max-h-64">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-card border-b border-border text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Service</th>
                    <th className="px-3 py-2 text-left font-medium">Metric</th>
                    <th className="px-3 py-2 text-left font-medium">Labels</th>
                    <th className="px-3 py-2 text-right font-medium">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {allSeries.slice(0, 60).map((row, idx) => (
                    <tr key={`${row.service}-${row.name}-${idx}`}>
                      <td className="px-3 py-1.5 font-mono text-muted-foreground">
                        {row.service}
                      </td>
                      <td className="px-3 py-1.5 font-mono">{row.name}</td>
                      <td className="px-3 py-1.5 font-mono text-muted-foreground">
                        {Object.entries(row.labels)
                          .map(([k, v]) => `${k}=${v}`)
                          .join(", ") || "—"}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                        {Number.isInteger(row.value)
                          ? row.value.toLocaleString()
                          : row.value.toFixed(4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </section>

      {!grafanaUrl ? (
        <Card>
          <CardContent className="py-5 text-sm text-muted-foreground">
            Grafana embeds are off. Start the local telemetry stack with{" "}
            <code className="font-mono text-foreground">make telemetry-up</code>{" "}
            and set{" "}
            <code className="font-mono text-foreground">
              NEXT_PUBLIC_GRAFANA_URL=http://localhost:3000
            </code>{" "}
            in <code className="font-mono text-foreground">.env.local</code> to embed full dashboards.
          </CardContent>
        </Card>
      ) : (
        <>
          {SECTIONS.map((section) => (
            <section key={section.title} className="space-y-3">
              <h2 className="text-lg font-semibold">{section.title}</h2>
              <div
                className={
                  section.columns === 3
                    ? "grid grid-cols-1 md:grid-cols-3 gap-4"
                    : "grid grid-cols-1 lg:grid-cols-2 gap-4"
                }
              >
                {section.panels.map((panel) => (
                  <GrafanaPanel
                    key={`${panel.dashboardUid}-${panel.panelId}`}
                    dashboardUid={panel.dashboardUid}
                    panelId={panel.panelId}
                    title={panel.title}
                    height={panel.height}
                  />
                ))}
              </div>
            </section>
          ))}

          {FULL_DASHBOARD_EMBEDS.map((dash) => (
            <section key={dash.uid} className="space-y-3">
              <h2 className="text-lg font-semibold">{dash.title}</h2>
              <Card>
                <CardContent className="p-0">
                  <iframe
                    src={`${grafanaUrl}/d/${dash.uid}/?orgId=1&theme=dark&kiosk`}
                    width="100%"
                    height={520}
                    frameBorder="0"
                    loading="lazy"
                    allow="fullscreen"
                    className="rounded-md"
                  />
                </CardContent>
              </Card>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
