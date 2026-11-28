"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Scale, RefreshCw, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useFeaturesets } from "@/lib/hooks/use-featuresets";
import {
  useDecisionCalibration,
  useDecisions,
} from "@/lib/hooks/use-decisions";
import { extractQuestionKeys } from "@/lib/api/decisions";
import { ReliabilityChart } from "@/components/decisions/reliability-chart";
import { BacktestDiffView } from "@/components/decisions/backtest-diff-view";

function statusClass(status: string): string {
  switch (status) {
    case "ok":
      return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    case "fallback":
      return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    case "error":
      return "bg-red-500/20 text-red-300 border-red-500/40";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function DecisionsPageInner() {
  const searchParams = useSearchParams();
  const initialFs = searchParams.get("featureset") ?? "";
  const initialTab = searchParams.get("tab") ?? "records";

  const [featuresetFilter, setFeaturesetFilter] = useState(initialFs);
  const [entityFilter, setEntityFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Calibration controls
  const [calQuestion, setCalQuestion] = useState("risk.takeover");
  const [calPositive, setCalPositive] = useState("chargeback");
  const [calWindowDays, setCalWindowDays] = useState("30");

  const { data: featuresets } = useFeaturesets();
  const featuresetNames = useMemo(
    () => (featuresets ?? []).map((f) => f.name).sort(),
    [featuresets],
  );

  const { data, isLoading, error, refetch, isFetching } = useDecisions({
    featureset: featuresetFilter || undefined,
    entity_id: entityFilter.trim() || undefined,
    limit: 200,
  });

  const records = useMemo(() => data?.decisions ?? [], [data]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      if (actionFilter && rec.action !== actionFilter) return false;
      if (statusFilter && rec.status !== statusFilter) return false;
      return true;
    });
  }, [records, actionFilter, statusFilter]);

  const distinctActions = useMemo(
    () => Array.from(new Set(records.map((r) => r.action))).sort(),
    [records],
  );
  const discoveredQuestions = useMemo(
    () => extractQuestionKeys(records),
    [records],
  );

  const kpis = useMemo(() => {
    const total = filteredRecords.length;
    if (total === 0) {
      return { total: 0, okRate: 0, fallbackRate: 0, medianLatency: 0 };
    }
    const okCount = filteredRecords.filter((r) => r.status === "ok").length;
    const fbCount = filteredRecords.filter((r) => r.status === "fallback").length;
    const latencies = filteredRecords.map((r) => r.latency_ms).sort((a, b) => a - b);
    const medianLatency = latencies[Math.floor(latencies.length / 2)] ?? 0;
    return {
      total,
      okRate: (okCount / total) * 100,
      fallbackRate: (fbCount / total) * 100,
      medianLatency,
    };
  }, [filteredRecords]);

  const calibrationQuery = useDecisionCalibration(
    calQuestion.trim() && calPositive.trim()
      ? {
          featureset: featuresetFilter || undefined,
          question: calQuestion.trim(),
          positive_outcome: calPositive.trim(),
          window_days: Math.max(1, Math.min(365, Number(calWindowDays) || 30)),
        }
      : null,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Decisions</h1>
          <p className="text-sm text-muted-foreground">
            Inspect decision records, measure calibration against outcomes, and test candidate policies.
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

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Decisions shown</p>
            <p className="text-2xl font-bold tabular-nums">{kpis.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Healthy rate</p>
            <p className="text-2xl font-bold tabular-nums">
              {kpis.okRate.toFixed(1)}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Fallback rate</p>
            <p className="text-2xl font-bold tabular-nums">
              {kpis.fallbackRate.toFixed(1)}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Median latency</p>
            <p className="text-2xl font-bold tabular-nums">{kpis.medianLatency} ms</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue={initialTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="records">Records</TabsTrigger>
          <TabsTrigger value="calibration">Calibration</TabsTrigger>
          <TabsTrigger value="backtest">Backtest diff</TabsTrigger>
        </TabsList>

        <TabsContent value="records" className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              aria-label="Filter by featureset"
              value={featuresetFilter}
              onChange={(e) => setFeaturesetFilter(e.target.value)}
              className="rounded-md border border-border bg-background px-2.5 py-2 text-sm text-foreground"
            >
              <option value="">All featuresets</option>
              {featuresetNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <Input
              aria-label="Filter by entity ID"
              placeholder="Entity ID"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
            />

            <select
              aria-label="Filter by action"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-md border border-border bg-background px-2.5 py-2 text-sm text-foreground"
            >
              <option value="">All actions</option>
              {distinctActions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-border bg-background px-2.5 py-2 text-sm text-foreground"
            >
              <option value="">All statuses</option>
              <option value="ok">ok</option>
              <option value="fallback">fallback</option>
              <option value="error">error</option>
              <option value="external">external</option>
            </select>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Could not load decisions. Check that query-server is running.
              </span>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-md" />
              ))}
            </div>
          ) : filteredRecords.length === 0 ? (
            <EmptyState
              icon={Scale}
              title="No decision records"
              description="Run a decision featureset query or widen your filters to inspect recorded decisions."
            />
          ) : (
            <Card>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="border-b border-border text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2.5 text-left font-medium">Decision ID</th>
                      <th className="px-3 py-2.5 text-left font-medium">Featureset</th>
                      <th className="px-3 py-2.5 text-left font-medium">Entity</th>
                      <th className="px-3 py-2.5 text-left font-medium">Action</th>
                      <th className="px-3 py-2.5 text-left font-medium">Rule</th>
                      <th className="px-3 py-2.5 text-left font-medium">Model</th>
                      <th className="px-3 py-2.5 text-left font-medium">Status</th>
                      <th className="px-3 py-2.5 text-right font-medium">Latency</th>
                      <th className="px-3 py-2.5 text-right font-medium">Decided at</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredRecords.map((rec) => (
                      <tr key={rec.decision_id} className="hover:bg-accent/30">
                        <td className="px-3 py-2 font-mono">
                          <Link
                            href={`/decisions/${encodeURIComponent(rec.decision_id)}`}
                            className="text-thyme-leaf hover:underline"
                          >
                            {rec.decision_id.slice(0, 12)}
                          </Link>
                        </td>
                        <td className="px-3 py-2">
                          <Link
                            href={`/catalog/featuresets/${encodeURIComponent(rec.featureset)}`}
                            className="hover:underline"
                          >
                            {rec.featureset}
                          </Link>
                        </td>
                        <td className="px-3 py-2 font-mono">{rec.entity_id}</td>
                        <td className="px-3 py-2 font-mono font-medium">
                          {rec.action}
                        </td>
                        <td className="px-3 py-2 font-mono text-muted-foreground">
                          {rec.rule_fired}
                        </td>
                        <td className="px-3 py-2 font-mono text-muted-foreground">
                          {rec.model_version}
                        </td>
                        <td className="px-3 py-2">
                          <Badge className={statusClass(rec.status)}>
                            {rec.status}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {rec.latency_ms} ms
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                          {new Date(rec.decided_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="calibration" className="space-y-4">
          <Card>
            <CardContent className="pt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1">
                <label htmlFor="cal-featureset" className="text-xs text-muted-foreground">
                  Featureset
                </label>
                <select
                  id="cal-featureset"
                  value={featuresetFilter}
                  onChange={(e) => setFeaturesetFilter(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-2.5 py-2 text-sm text-foreground"
                >
                  <option value="">All featuresets</option>
                  {featuresetNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label htmlFor="cal-question" className="text-xs text-muted-foreground">
                  Question probability key
                </label>
                <Input
                  id="cal-question"
                  list="discovered-questions"
                  value={calQuestion}
                  onChange={(e) => setCalQuestion(e.target.value)}
                  placeholder="risk.takeover"
                />
                <datalist id="discovered-questions">
                  {discoveredQuestions.map((q) => (
                    <option key={q} value={q} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-1">
                <label htmlFor="cal-positive" className="text-xs text-muted-foreground">
                  Positive outcome label
                </label>
                <Input
                  id="cal-positive"
                  value={calPositive}
                  onChange={(e) => setCalPositive(e.target.value)}
                  placeholder="chargeback"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="cal-window" className="text-xs text-muted-foreground">
                  Attachment window (days)
                </label>
                <Input
                  id="cal-window"
                  type="number"
                  min={1}
                  max={365}
                  value={calWindowDays}
                  onChange={(e) => setCalWindowDays(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {calibrationQuery.isLoading ? (
            <Skeleton className="h-80 w-full rounded-lg" />
          ) : calibrationQuery.error ? (
            <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Could not compute calibration. Check that query-server has access to decision records and outcomes.
              </span>
            </div>
          ) : calibrationQuery.data ? (
            <ReliabilityChart report={calibrationQuery.data} />
          ) : null}
        </TabsContent>

        <TabsContent value="backtest">
          <BacktestDiffView
            featuresets={featuresetNames}
            initialFeatureset={featuresetFilter || undefined}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function DecisionsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-lg" />}>
      <DecisionsPageInner />
    </Suspense>
  );
}
