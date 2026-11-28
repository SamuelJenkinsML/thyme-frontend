"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { CalibrationMetrics, CalibrationReport } from "@/lib/types";

interface ReliabilityChartProps {
  report: CalibrationReport;
}

const CHART_W = 520;
const CHART_H = 300;
const PAD = { top: 20, right: 24, bottom: 42, left: 52 };
const PLOT_W = CHART_W - PAD.left - PAD.right;
const PLOT_H = CHART_H - PAD.top - PAD.bottom;

function xPos(p: number): number {
  return PAD.left + Math.max(0, Math.min(1, p)) * PLOT_W;
}

function yPos(p: number): number {
  return PAD.top + (1 - Math.max(0, Math.min(1, p))) * PLOT_H;
}

function formatMetric(value: number | null | undefined, digits = 3): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return value.toFixed(digits);
}

export function ReliabilityChart({ report }: ReliabilityChartProps) {
  const modelKeys = useMemo(
    () => Object.keys(report.by_model ?? {}).sort(),
    [report.by_model],
  );
  const [selectedModel, setSelectedModel] = useState<string>("__overall__");

  const activeMetrics: CalibrationMetrics =
    selectedModel === "__overall__"
      ? report.overall
      : report.by_model[selectedModel] ?? report.overall;

  const populatedBins = activeMetrics.bins.filter(
    (b) => b.count > 0 && b.mean_predicted !== null && b.empirical_rate !== null,
  );
  const maxCount = Math.max(1, ...activeMetrics.bins.map((b) => b.count));

  const polylinePoints = populatedBins
    .map((b) => `${xPos(b.mean_predicted!).toFixed(1)},${yPos(b.empirical_rate!).toFixed(1)}`)
    .join(" ");

  const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1.0];
  const eceAlert = activeMetrics.ece !== null && activeMetrics.ece > 0.1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">Question: {report.question}</Badge>
          <Badge variant="outline">Positive outcome: {report.positive_outcome}</Badge>
          {eceAlert ? (
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40">
              ECE above 0.10
            </Badge>
          ) : (
            <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40">
              Calibration within target
            </Badge>
          )}
        </div>

        {modelKeys.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="calibration-model-select" className="text-muted-foreground">
              Model slice
            </label>
            <select
              id="calibration-model-select"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="rounded-md border border-border bg-background px-2.5 py-1 text-xs text-foreground"
            >
              <option value="__overall__">All models ({report.overall.count})</option>
              {modelKeys.map((m) => (
                <option key={m} value={m}>
                  {m} ({report.by_model[m]?.count ?? 0})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Brier score</p>
            <p className="text-2xl font-bold tabular-nums">
              {formatMetric(activeMetrics.brier_score, 4)}
            </p>
            <p className="text-xs text-muted-foreground">Lower is better</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Expected calibration error</p>
            <p className="text-2xl font-bold tabular-nums">
              {formatMetric(activeMetrics.ece, 4)}
            </p>
            <p className="text-xs text-muted-foreground">Alert threshold: 0.1000</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Attached outcomes</p>
            <p className="text-2xl font-bold tabular-nums">{activeMetrics.count}</p>
            <p className="text-xs text-muted-foreground">
              {activeMetrics.positives} positive ({activeMetrics.count > 0
                ? `${((activeMetrics.positives / activeMetrics.count) * 100).toFixed(1)}%`
                : "0%"})
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Unattached outcomes</p>
            <p className="text-2xl font-bold tabular-nums">{report.unattached_count}</p>
            <p className="text-xs text-muted-foreground">No matching decision found</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Reliability diagram</CardTitle>
          </CardHeader>
          <CardContent>
            <svg
              viewBox={`0 0 ${CHART_W} ${CHART_H}`}
              role="img"
              aria-label={`Reliability curve for ${report.question}`}
              className="w-full h-auto max-h-[340px]"
            >
              {/* Grid lines */}
              {ticks.map((t) => (
                <g key={t}>
                  <line
                    x1={PAD.left}
                    y1={yPos(t)}
                    x2={PAD.left + PLOT_W}
                    y2={yPos(t)}
                    stroke="currentColor"
                    strokeOpacity={0.12}
                  />
                  <line
                    x1={xPos(t)}
                    y1={PAD.top}
                    x2={xPos(t)}
                    y2={PAD.top + PLOT_H}
                    stroke="currentColor"
                    strokeOpacity={0.12}
                  />
                  <text
                    x={PAD.left - 8}
                    y={yPos(t) + 4}
                    textAnchor="end"
                    fontSize={10}
                    fill="currentColor"
                    fillOpacity={0.65}
                  >
                    {t.toFixed(1)}
                  </text>
                  <text
                    x={xPos(t)}
                    y={PAD.top + PLOT_H + 16}
                    textAnchor="middle"
                    fontSize={10}
                    fill="currentColor"
                    fillOpacity={0.65}
                  >
                    {t.toFixed(1)}
                  </text>
                </g>
              ))}

              {/* Sample count histogram along bottom */}
              {activeMetrics.bins.map((bin) => {
                const bw = (bin.upper - bin.lower) * PLOT_W;
                const bh = (bin.count / maxCount) * (PLOT_H * 0.25);
                return (
                  <rect
                    key={bin.bin_index}
                    x={xPos(bin.lower) + 1}
                    y={PAD.top + PLOT_H - bh}
                    width={Math.max(1, bw - 2)}
                    height={bh}
                    fill="#10b981"
                    fillOpacity={0.16}
                  >
                    <title>
                      {`Band ${bin.lower.toFixed(1)}-${bin.upper.toFixed(1)}: ${bin.positives}/${bin.count}`}
                    </title>
                  </rect>
                );
              })}

              {/* Perfect calibration reference */}
              <line
                x1={xPos(0)}
                y1={yPos(0)}
                x2={xPos(1)}
                y2={yPos(1)}
                stroke="currentColor"
                strokeOpacity={0.45}
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />

              {/* Empirical reliability curve */}
              {populatedBins.length >= 2 && (
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeWidth={2.25}
                  points={polylinePoints}
                />
              )}
              {populatedBins.map((bin) => {
                const radius = 3.5 + Math.min(5, (bin.count / maxCount) * 5);
                return (
                  <circle
                    key={bin.bin_index}
                    cx={xPos(bin.mean_predicted!)}
                    cy={yPos(bin.empirical_rate!)}
                    r={radius}
                    fill="#10b981"
                    stroke="#09090b"
                    strokeWidth={1.5}
                  >
                    <title>
                      {`Predicted ${(bin.mean_predicted! * 100).toFixed(1)}% vs observed ${(bin.empirical_rate! * 100).toFixed(1)}% (${bin.positives}/${bin.count})`}
                    </title>
                  </circle>
                );
              })}

              <text
                x={PAD.left + PLOT_W / 2}
                y={CHART_H - 6}
                textAnchor="middle"
                fontSize={11}
                fill="currentColor"
                fillOpacity={0.75}
              >
                Predicted probability
              </text>
              <text
                x={14}
                y={PAD.top + PLOT_H / 2}
                textAnchor="middle"
                fontSize={11}
                fill="currentColor"
                fillOpacity={0.75}
                transform={`rotate(-90 14 ${PAD.top + PLOT_H / 2})`}
              >
                Observed rate
              </text>
            </svg>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Probability bands</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[340px] overflow-auto">
              <table className="w-full text-xs">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Band</th>
                    <th className="px-2 py-2 text-right font-medium">n</th>
                    <th className="px-2 py-2 text-right font-medium">Pred</th>
                    <th className="px-3 py-2 text-right font-medium">Obs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {activeMetrics.bins.map((bin) => (
                    <tr key={bin.bin_index}>
                      <td className="px-3 py-1.5 font-mono">
                        {bin.lower.toFixed(1)}–{bin.upper.toFixed(1)}
                      </td>
                      <td className="px-2 py-1.5 text-right tabular-nums">
                        {bin.count}
                      </td>
                      <td className="px-2 py-1.5 text-right tabular-nums">
                        {bin.mean_predicted !== null
                          ? `${(bin.mean_predicted * 100).toFixed(1)}%`
                          : "—"}
                      </td>
                      <td className="px-3 py-1.5 text-right tabular-nums">
                        {bin.empirical_rate !== null
                          ? `${(bin.empirical_rate * 100).toFixed(1)}%`
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
