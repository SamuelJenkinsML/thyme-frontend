"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, AlertCircle, Play } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDecision, useDecisionOutcomes } from "@/lib/hooks/use-decisions";
import {
  parseDecisionJudgments,
  parseDecisionState,
} from "@/lib/api/decisions";

interface Props {
  params: Promise<{ id: string }>;
}

export default function DecisionDetailPage({ params }: Props) {
  const { id } = use(params);
  const decisionId = decodeURIComponent(id);

  const { data: record, isLoading, error } = useDecision(decisionId);
  const { data: outcomesData } = useDecisionOutcomes(decisionId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="space-y-4">
        <Link
          href="/decisions"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to decisions
        </Link>
        <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Decision record not found. Confirm the ID or verify that the offline store is reachable.
          </span>
        </div>
      </div>
    );
  }

  const stateFields = parseDecisionState(record.state);
  const judgments = parseDecisionJudgments(record.judgments);
  const outcomes = outcomesData?.outcomes ?? [];

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Decisions", href: "/decisions" },
          { label: record.decision_id.slice(0, 14) },
        ]}
      />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-mono text-xl font-bold tracking-tight">
              {record.decision_id}
            </h1>
            <Badge variant="outline">{record.status}</Badge>
            <Badge className="bg-thyme-leaf/20 text-thyme-leaf border-thyme-leaf/40 font-mono">
              {record.action}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Featureset{" "}
            <Link
              href={`/catalog/featuresets/${encodeURIComponent(record.featureset)}`}
              className="text-foreground hover:underline font-medium"
            >
              {record.featureset}
            </Link>{" "}
            · Entity <span className="font-mono text-foreground">{record.entity_id}</span> ·{" "}
            {new Date(record.decided_at).toLocaleString()}
          </p>
        </div>

        <Link
          href={`/decisions?tab=backtest&featureset=${encodeURIComponent(record.featureset)}`}
        >
          <Button variant="outline" size="sm">
            <Play className="mr-1.5 h-3.5 w-3.5" />
            Replay in backtest
          </Button>
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Rule fired</p>
            <p className="font-mono text-sm font-semibold">{record.rule_fired}</p>
            <p className="text-xs text-muted-foreground">
              Policy v{record.policy_version}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Model</p>
            <p className="font-mono text-sm font-semibold">{record.model_version}</p>
            <p className="text-xs text-muted-foreground truncate">
              {record.model_alias}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Latency &amp; cost</p>
            <p className="font-mono text-sm font-semibold tabular-nums">
              {record.latency_ms} ms
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {record.cost_usd != null ? `$${record.cost_usd.toFixed(5)}` : "No cost recorded"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">State hash</p>
            <p className="font-mono text-xs font-semibold truncate">
              {record.state_hash}
            </p>
            <p className="text-xs text-muted-foreground">
              Renderer v{record.renderer_version} · {record.replica_id}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Canonical state snapshot</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {stateFields.length === 0 ? (
              <pre className="p-4 text-xs overflow-auto">{record.state}</pre>
            ) : (
              <table className="w-full text-xs">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Feature</th>
                    <th className="px-3 py-2 text-left font-medium">Value</th>
                    <th className="px-3 py-2 text-left font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {stateFields.map((field) => (
                    <tr key={field.name}>
                      <td className="px-3 py-2 font-mono font-medium">
                        {field.name}
                      </td>
                      <td className="px-3 py-2 font-mono">
                        {typeof field.value === "object"
                          ? JSON.stringify(field.value)
                          : String(field.value ?? "null")}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {field.description ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Judgments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {judgments.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No model judgments recorded for this decision.
              </p>
            ) : (
              judgments.map((j) => (
                <div
                  key={j.question}
                  className="rounded-md border border-border/70 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold">
                      {j.question}
                    </span>
                    {j.choice && (
                      <Badge variant="secondary" className="font-mono text-xs">
                        {j.choice}
                      </Badge>
                    )}
                    {j.type === "noul" && j.noul !== undefined && (
                      <Badge variant="secondary" className="font-mono text-xs">
                        {(j.noul * 100).toFixed(1)}%
                      </Badge>
                    )}
                    {j.type === "score" && j.score !== undefined && (
                      <Badge variant="secondary" className="font-mono text-xs">
                        score {j.score}
                      </Badge>
                    )}
                  </div>

                  {j.type === "choice" && j.probabilities && (
                    <div className="space-y-1.5">
                      {Object.entries(j.probabilities)
                        .sort(([, a], [, b]) => b - a)
                        .map(([opt, prob]) => (
                          <div key={opt} className="space-y-0.5">
                            <div className="flex justify-between text-xs font-mono">
                              <span>{opt}</span>
                              <span className="tabular-nums">
                                {(prob * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full bg-thyme-leaf"
                                style={{
                                  width: `${Math.max(0, Math.min(100, prob * 100))}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  )}

                  {j.type === "noul" && j.noul !== undefined && (
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-thyme-leaf"
                        style={{
                          width: `${Math.max(0, Math.min(100, j.noul * 100))}%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Attached outcomes ({outcomes.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {outcomes.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground">
              No outcomes attached to this decision within 30 days.
            </p>
          ) : (
            <table className="w-full text-xs">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Outcome</th>
                  <th className="px-3 py-2 text-left font-medium">Link</th>
                  <th className="px-3 py-2 text-right font-medium">Value</th>
                  <th className="px-3 py-2 text-right font-medium">Occurred at</th>
                  <th className="px-3 py-2 text-right font-medium">Recorded at</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {outcomes.map((out) => (
                  <tr key={out.outcome_id}>
                    <td className="px-3 py-2 font-mono font-medium">
                      {out.outcome}
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant="outline">
                        {out.decision_id ? "direct ID" : "entity window"}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {out.value !== null && out.value !== undefined
                        ? out.value
                        : "—"}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                      {new Date(out.occurred_at).toLocaleString()}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                      {new Date(out.recorded_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
