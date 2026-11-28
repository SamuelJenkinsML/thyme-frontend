"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Play, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useBacktestDecisions } from "@/lib/hooks/use-decisions";
import type { BacktestResponse, PolicyDef } from "@/lib/types";

interface BacktestDiffViewProps {
  featuresets: string[];
  initialFeatureset?: string;
}

function buildTransitionMatrix(
  res: BacktestResponse,
): { actions: string[]; counts: Record<string, Record<string, number>> } {
  if (res.transition_matrix && Object.keys(res.transition_matrix).length > 0) {
    const actionSet = new Set<string>();
    for (const [from, row] of Object.entries(res.transition_matrix)) {
      actionSet.add(from);
      for (const to of Object.keys(row)) actionSet.add(to);
    }
    return {
      actions: Array.from(actionSet).sort(),
      counts: res.transition_matrix,
    };
  }
  const counts: Record<string, Record<string, number>> = {};
  const actionSet = new Set<string>();
  for (const row of res.rows) {
    actionSet.add(row.live_action);
    actionSet.add(row.candidate_action);
    counts[row.live_action] ??= {};
    counts[row.live_action][row.candidate_action] =
      (counts[row.live_action][row.candidate_action] ?? 0) + 1;
  }
  return { actions: Array.from(actionSet).sort(), counts };
}

function changeBadge(label?: string, changed?: boolean) {
  if (label === "model_change") {
    return (
      <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40">
        model change
      </Badge>
    );
  }
  if (label === "within_noise") {
    return (
      <Badge className="bg-sky-500/20 text-sky-300 border-sky-500/40">
        within noise
      </Badge>
    );
  }
  if (label === "policy_change" || changed) {
    return (
      <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/40">
        policy change
      </Badge>
    );
  }
  return <Badge variant="outline">unchanged</Badge>;
}

export function BacktestDiffView({
  featuresets,
  initialFeatureset,
}: BacktestDiffViewProps) {
  const [featureset, setFeatureset] = useState(
    initialFeatureset || featuresets[0] || "",
  );
  const [mode, setMode] = useState<"policy" | "reask">("policy");
  const [limit, setLimit] = useState("100");
  const [samples, setSamples] = useState("1");
  const [modelOverride, setModelOverride] = useState("");
  const [policyJson, setPolicyJson] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);
  const [onlyChanged, setOnlyChanged] = useState(true);

  const mutation = useBacktestDecisions();

  function handleRun() {
    setParseError(null);
    if (!featureset.trim()) {
      setParseError("Select a featureset before running a backtest.");
      return;
    }

    let parsedPolicy: PolicyDef | undefined;
    if (policyJson.trim()) {
      try {
        parsedPolicy = JSON.parse(policyJson) as PolicyDef;
      } catch {
        setParseError("Candidate policy JSON is not valid JSON.");
        return;
      }
    }

    mutation.mutate({
      featureset: featureset.trim(),
      mode,
      limit: Math.max(1, Math.min(500, Number(limit) || 100)),
      samples:
        mode === "reask" ? Math.max(1, Math.min(10, Number(samples) || 1)) : 1,
      model: mode === "reask" && modelOverride.trim() ? modelOverride.trim() : undefined,
      policy: parsedPolicy,
    });
  }

  const result = mutation.data;
  const matrix = useMemo(
    () => (result ? buildTransitionMatrix(result) : null),
    [result],
  );
  const visibleRows = useMemo(() => {
    if (!result) return [];
    return onlyChanged ? result.rows.filter((r) => r.changed) : result.rows;
  }, [result, onlyChanged]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Run candidate backtest</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <label htmlFor="bt-featureset" className="text-xs text-muted-foreground">
                Featureset
              </label>
              {featuresets.length > 0 ? (
                <select
                  id="bt-featureset"
                  value={featureset}
                  onChange={(e) => setFeatureset(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-2.5 py-2 text-sm text-foreground"
                >
                  {featuresets.map((fs) => (
                    <option key={fs} value={fs}>
                      {fs}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id="bt-featureset"
                  placeholder="CardCheckout"
                  value={featureset}
                  onChange={(e) => setFeatureset(e.target.value)}
                />
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="bt-mode" className="text-xs text-muted-foreground">
                Mode
              </label>
              <select
                id="bt-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as "policy" | "reask")}
                className="w-full rounded-md border border-border bg-background px-2.5 py-2 text-sm text-foreground"
              >
                <option value="policy">Policy replay (0 model calls)</option>
                <option value="reask">Model re-ask</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="bt-limit" className="text-xs text-muted-foreground">
                Record limit
              </label>
              <Input
                id="bt-limit"
                type="number"
                min={1}
                max={500}
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
              />
            </div>

            {mode === "reask" ? (
              <div className="space-y-1">
                <label htmlFor="bt-samples" className="text-xs text-muted-foreground">
                  Samples per record
                </label>
                <Input
                  id="bt-samples"
                  type="number"
                  min={1}
                  max={10}
                  value={samples}
                  onChange={(e) => setSamples(e.target.value)}
                />
              </div>
            ) : (
              <div className="flex items-end">
                <Button
                  onClick={handleRun}
                  disabled={mutation.isPending}
                  className="w-full"
                >
                  <Play className="mr-1.5 h-3.5 w-3.5" />
                  {mutation.isPending ? "Running..." : "Run backtest"}
                </Button>
              </div>
            )}
          </div>

          {mode === "reask" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="bt-model" className="text-xs text-muted-foreground">
                  Candidate model override (optional)
                </label>
                <Input
                  id="bt-model"
                  placeholder="jev-1.15.0"
                  value={modelOverride}
                  onChange={(e) => setModelOverride(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleRun}
                  disabled={mutation.isPending}
                  className="w-full"
                >
                  <Play className="mr-1.5 h-3.5 w-3.5" />
                  {mutation.isPending ? "Running..." : "Run re-ask backtest"}
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor="bt-policy-json" className="text-xs text-muted-foreground">
              Candidate policy JSON override (optional)
            </label>
            <textarea
              id="bt-policy-json"
              rows={3}
              placeholder='Leave empty to replay the committed policy, or paste a PolicyDef JSON object.'
              value={policyJson}
              onChange={(e) => setPolicyJson(e.target.value)}
              className="w-full rounded-md border border-border bg-background p-2.5 font-mono text-xs text-foreground"
            />
          </div>

          {(parseError || mutation.error) && (
            <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                {parseError ??
                  (mutation.error instanceof Error
                    ? mutation.error.message
                    : "Backtest request failed.")}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {result && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <Card>
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground">Records evaluated</p>
                <p className="text-2xl font-bold tabular-nums">{result.total}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground">Actions changed</p>
                <p className="text-2xl font-bold tabular-nums">{result.changed}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground">Flip rate</p>
                <p className="text-2xl font-bold tabular-nums">
                  {result.total > 0
                    ? `${((result.changed / result.total) * 100).toFixed(1)}%`
                    : "0.0%"}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground">Policy version / samples</p>
                <p className="text-2xl font-bold tabular-nums">
                  v{result.policy_version} · {result.samples}x
                </p>
              </CardContent>
            </Card>
          </div>

          {matrix && matrix.actions.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  Action transition matrix (live row → candidate column)
                </CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="px-3 py-2 text-left font-medium">Live ↓ / Candidate →</th>
                      {matrix.actions.map((act) => (
                        <th key={act} className="px-3 py-2 text-right font-mono font-medium">
                          {act}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {matrix.actions.map((from) => (
                      <tr key={from}>
                        <td className="px-3 py-2 font-mono font-medium">{from}</td>
                        {matrix.actions.map((to) => {
                          const count = matrix.counts[from]?.[to] ?? 0;
                          const changedCell = from !== to && count > 0;
                          return (
                            <td
                              key={to}
                              className={`px-3 py-2 text-right tabular-nums ${
                                changedCell
                                  ? "bg-amber-500/15 font-semibold text-amber-300"
                                  : count > 0
                                    ? "text-foreground"
                                    : "text-muted-foreground/50"
                              }`}
                            >
                              {count}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">
                Decision diff ({visibleRows.length} shown)
              </CardTitle>
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyChanged}
                  onChange={(e) => setOnlyChanged(e.target.checked)}
                />
                Show changed only
              </label>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              {visibleRows.length === 0 ? (
                <p className="p-6 text-sm text-muted-foreground">
                  No decisions changed under this candidate.
                </p>
              ) : (
                <table className="w-full text-xs">
                  <thead className="border-b border-border text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Decision</th>
                      <th className="px-3 py-2 text-left font-medium">Entity</th>
                      <th className="px-3 py-2 text-left font-medium">Live action</th>
                      <th className="px-3 py-2 text-left font-medium">Candidate</th>
                      <th className="px-3 py-2 text-left font-medium">Classification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {visibleRows.map((row) => (
                      <tr key={row.decision_id} className="hover:bg-accent/30">
                        <td className="px-3 py-2 font-mono">
                          <Link
                            href={`/decisions/${encodeURIComponent(row.decision_id)}`}
                            className="text-thyme-leaf hover:underline"
                          >
                            {row.decision_id.slice(0, 12)}
                          </Link>
                        </td>
                        <td className="px-3 py-2 font-mono">{row.entity_id}</td>
                        <td className="px-3 py-2 font-mono">{row.live_action}</td>
                        <td className="px-3 py-2 font-mono font-medium">
                          {row.candidate_action}
                        </td>
                        <td className="px-3 py-2">
                          {changeBadge(row.change_label, row.changed)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
