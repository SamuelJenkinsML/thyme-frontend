"use client";

import Link from "next/link";
import { Scale, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDecisions } from "@/lib/hooks/use-decisions";
import type { FeaturesetRecord } from "@/lib/types";

interface DecisionsSectionProps {
  fs: FeaturesetRecord;
}

export function DecisionsSection({ fs }: DecisionsSectionProps) {
  const decisionExtractors = (fs.spec.extractors ?? []).filter(
    (e) => e.kind === "DECISION" || Boolean(e.decision),
  );
  const policies = fs.spec.policies ?? [];

  const hasDecisionSpec = decisionExtractors.length > 0 || policies.length > 0;
  const { data } = useDecisions(
    hasDecisionSpec ? { featureset: fs.name, limit: 10 } : undefined,
  );

  if (!hasDecisionSpec) return null;

  const recentDecisions = data?.decisions ?? [];

  return (
    <section id="decisions" className="scroll-mt-20 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 text-thyme-leaf" />
          <h2 className="text-lg font-semibold">Decisions &amp; policies</h2>
          {fs.spec.record_mode && (
            <Badge variant="outline">Record mode: {fs.spec.record_mode}</Badge>
          )}
        </div>
        <Link
          href={`/decisions?featureset=${encodeURIComponent(fs.name)}`}
          className="flex items-center gap-1 text-xs text-thyme-leaf hover:underline"
        >
          Open Decisions view
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {decisionExtractors.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {decisionExtractors.map((ext) => {
            const dec = ext.decision;
            return (
              <Card key={ext.name}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <span className="font-mono">{ext.name}</span>
                    {dec?.model && <Badge variant="secondary">{dec.model}</Badge>}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {dec?.provider && (
                    <p className="text-muted-foreground">
                      Provider: <span className="text-foreground font-mono">{dec.provider}</span>
                    </p>
                  )}
                  {dec?.questions && dec.questions.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-muted-foreground">Questions</p>
                      <ul className="space-y-1">
                        {dec.questions.map((q) => (
                          <li
                            key={q.name}
                            className="rounded border border-border/60 bg-background/50 px-2 py-1"
                          >
                            <span className="font-mono font-medium">{q.name}</span>
                            {q.question ? `: ${q.question}` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {policies.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Committed policies</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {policies.map((pol, idx) => (
              <div
                key={`${pol.name ?? "policy"}-${pol.version}-${idx}`}
                className="rounded-md border border-border/70 p-3 text-xs space-y-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold">
                    {pol.name ?? "action"}
                  </span>
                  <Badge variant="outline">v{pol.version}</Badge>
                  <Badge variant="secondary">fallback: {pol.fallback}</Badge>
                </div>
                <ol className="list-decimal list-inside space-y-1 font-mono text-[11px] text-muted-foreground">
                  {(pol.rules ?? []).map((rule, rIdx) => (
                    <li key={rIdx}>
                      <span className="text-foreground font-medium">{rule.action}</span>
                      {rule.when ? ` when ${JSON.stringify(rule.when)}` : " (default)"}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Recent decisions</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {recentDecisions.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground">
              No decisions recorded yet for {fs.name}.
            </p>
          ) : (
            <table className="w-full text-xs">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Decision ID</th>
                  <th className="px-3 py-2 text-left font-medium">Entity</th>
                  <th className="px-3 py-2 text-left font-medium">Action</th>
                  <th className="px-3 py-2 text-left font-medium">Status</th>
                  <th className="px-3 py-2 text-right font-medium">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {recentDecisions.map((rec) => (
                  <tr key={rec.decision_id} className="hover:bg-accent/30">
                    <td className="px-3 py-2 font-mono">
                      <Link
                        href={`/decisions/${encodeURIComponent(rec.decision_id)}`}
                        className="text-thyme-leaf hover:underline"
                      >
                        {rec.decision_id.slice(0, 12)}
                      </Link>
                    </td>
                    <td className="px-3 py-2 font-mono">{rec.entity_id}</td>
                    <td className="px-3 py-2 font-mono font-medium">{rec.action}</td>
                    <td className="px-3 py-2">{rec.status}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {rec.latency_ms} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
