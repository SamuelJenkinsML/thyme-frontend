"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import rawTokens from "@/brand/explainer-tokens.json";

export interface ArmMetricRecord {
  count: number;
  frauds: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  auroc: number;
  brier_score: number;
  ece: number;
  latency_p50_ms: number;
  latency_p95_ms: number;
  mean_input_tokens: number;
  cost_per_1k_usd: number;
  net_value_per_1k_usd: number;
  action_counts: Record<string, number>;
}

export interface ArmComparisonRecord {
  total_compared: number;
  changed_actions: number;
  newly_caught_frauds: string[];
  avoided_false_declines: string[];
  newly_missed_frauds: string[];
  new_false_positives: string[];
}

export interface ProviderMatrixData {
  model: string;
  samples_per_state: number;
  arms: Record<string, ArmMetricRecord>;
  comparisons?: Record<string, ArmComparisonRecord>;
}

export interface DecisionsBenchmarkArtifact {
  generated_at: string;
  environment: string;
  dataset: {
    name: string;
    sha256: string;
    n_fraud: number;
    n_honest: number;
    seed: number;
  };
  leakage_check: {
    passed: boolean;
    rows_evaluated: number;
    worst_single_rule_name: string;
    worst_single_rule_f1: number;
  };
  matrix: {
    cohort_size: number;
    cohort_frauds: number;
    providers: Record<string, ProviderMatrixData>;
  };
}

type MetricView = "quality" | "calibration" | "efficiency";

const ARM_LABELS: Record<string, { short: string; name: string; color: string }> = {
  A: { short: "Arm A", name: "Event only", color: "#9aa88f" },
  B: { short: "Arm B", name: "Thyme windowed state", color: "#2e5a1c" },
  C: { short: "Arm C", name: "Raw 24h JSON dump", color: "#b45309" },
};

export function ArmBenchmarkChart({ data }: { data: DecisionsBenchmarkArtifact }) {
  const providerKeys = Object.keys(data.matrix.providers);
  const [providerKey, setProviderKey] = useState(providerKeys[0] ?? "jev");
  const [view, setView] = useState<MetricView>("quality");

  const provider = data.matrix.providers[providerKey];
  if (!provider) return null;

  const arms = ["A", "B", "C"].filter((k) => Boolean(provider.arms[k]));
  const compAB = provider.comparisons?.A_to_B;
  const p = rawTokens.light;

  const bars: { key: string; label: string; unit: string; lowerIsBetter?: boolean; value: (a: ArmMetricRecord) => number; max: number }[] =
    view === "quality"
      ? [
          { key: "f1", label: "F1 Score", unit: "", value: (a) => a.f1, max: 1 },
          { key: "recall", label: "Fraud Recall", unit: "", value: (a) => a.recall, max: 1 },
          { key: "precision", label: "Precision", unit: "", value: (a) => a.precision, max: 1 },
          { key: "auroc", label: "AUROC", unit: "", value: (a) => a.auroc, max: 1 },
        ]
      : view === "calibration"
        ? [
            { key: "brier", label: "Brier Score", unit: "", lowerIsBetter: true, value: (a) => a.brier_score, max: 0.5 },
            { key: "ece", label: "ECE (10 bins)", unit: "", lowerIsBetter: true, value: (a) => a.ece, max: 0.5 },
          ]
        : [
            {
              key: "tokens",
              label: "Mean Input Tokens",
              unit: " tok",
              lowerIsBetter: true,
              value: (a) => a.mean_input_tokens,
              max: Math.max(...arms.map((k) => provider.arms[k].mean_input_tokens), 100),
            },
            {
              key: "p50",
              label: "Latency p50",
              unit: " ms",
              lowerIsBetter: true,
              value: (a) => a.latency_p50_ms,
              max: Math.max(...arms.map((k) => provider.arms[k].latency_p50_ms), 100),
            },
            {
              key: "p95",
              label: "Latency p95",
              unit: " ms",
              lowerIsBetter: true,
              value: (a) => a.latency_p95_ms,
              max: Math.max(...arms.map((k) => provider.arms[k].latency_p95_ms), 100),
            },
          ];

  return (
    <div
      className="my-8 rounded-2xl border overflow-hidden"
      style={{ backgroundColor: p.bg, borderColor: p.rule, color: p.ink }}
    >
      {/* Controls */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b"
        style={{ backgroundColor: p.bgSunken, borderColor: p.rule }}
      >
        <div>
          <div className="text-sm font-semibold">
            Measured Arm A / B / C Matrix — {data.dataset.name}
          </div>
          <div
            className="text-xs mt-0.5"
            style={{ color: p.inkDim, fontFamily: rawTokens.type.mono }}
          >
            env={data.environment} · n={data.matrix.cohort_size} ({data.matrix.cohort_frauds} frauds) ·
            samples={provider.samples_per_state} · leakage check={data.leakage_check.passed ? "PASS" : "FAIL"}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: p.rule }}>
            {providerKeys.map((k) => {
              const active = k === providerKey;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setProviderKey(k)}
                  className="px-3 py-1 text-xs font-medium transition-colors"
                  style={{
                    fontFamily: rawTokens.type.mono,
                    backgroundColor: active ? p.ink : p.bgRaised,
                    color: active ? p.bg : p.ink,
                  }}
                >
                  {data.matrix.providers[k].model}
                </button>
              );
            })}
          </div>

          <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: p.rule }}>
            {(["quality", "calibration", "efficiency"] as const).map((v) => {
              const active = v === view;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className="px-2.5 py-1 text-xs capitalize transition-colors"
                  style={{
                    fontFamily: rawTokens.type.mono,
                    backgroundColor: active ? p.leaf : p.bgRaised,
                    color: active ? "#ffffff" : p.ink,
                  }}
                >
                  {v}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-5 px-5 pt-4 text-xs" style={{ fontFamily: rawTokens.type.mono }}>
        {arms.map((arm) => (
          <div key={arm} className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-sm inline-block"
              style={{ backgroundColor: ARM_LABELS[arm].color }}
            />
            <span>
              <strong>{ARM_LABELS[arm].short}</strong>: {ARM_LABELS[arm].name}
            </span>
          </div>
        ))}
      </div>

      {/* Metric bar groups */}
      <div className="p-5 grid gap-5 md:grid-cols-2">
        {bars.map((metric) => (
          <div
            key={metric.key}
            className="rounded-xl border p-4"
            style={{ backgroundColor: p.bgRaised, borderColor: p.rule }}
          >
            <div className="flex items-baseline justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: rawTokens.type.mono }}>
                {metric.label}
              </span>
              {metric.lowerIsBetter && (
                <span className="text-[11px]" style={{ color: p.inkDim, fontFamily: rawTokens.type.mono }}>
                  lower is better
                </span>
              )}
            </div>
            <div className="space-y-2.5">
              {arms.map((arm) => {
                const val = metric.value(provider.arms[arm]);
                const pct = Math.min(100, Math.max(2, (val / metric.max) * 100));
                const formatted =
                  metric.unit === " tok" || metric.unit === " ms"
                    ? `${Math.round(val).toLocaleString()}${metric.unit}`
                    : val.toFixed(3);
                return (
                  <div key={arm} className="grid grid-cols-[54px_1fr_76px] items-center gap-2">
                    <span className="text-xs font-medium" style={{ fontFamily: rawTokens.type.mono }}>
                      {ARM_LABELS[arm].short}
                    </span>
                    <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: p.bgSunken }}>
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: ARM_LABELS[arm].color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                      />
                    </div>
                    <span
                      className="text-xs text-right tabular-nums font-semibold"
                      style={{ fontFamily: rawTokens.type.mono }}
                    >
                      {formatted}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Honest Flip Breakdown (Arm A -> Arm B) */}
      {compAB && (
        <div
          className="px-5 py-4 border-t grid grid-cols-2 md:grid-cols-4 gap-3 text-center"
          style={{ backgroundColor: p.bgRaised, borderColor: p.rule }}
        >
          <div className="rounded-lg border p-2.5" style={{ borderColor: p.rule, backgroundColor: p.bg }}>
            <div className="text-[11px] uppercase" style={{ color: p.inkDim, fontFamily: rawTokens.type.mono }}>
              Newly caught frauds
            </div>
            <div className="text-xl font-bold mt-1" style={{ color: p.stream, fontFamily: rawTokens.type.mono }}>
              +{compAB.newly_caught_frauds.length}
            </div>
          </div>
          <div className="rounded-lg border p-2.5" style={{ borderColor: p.rule, backgroundColor: p.bg }}>
            <div className="text-[11px] uppercase" style={{ color: p.inkDim, fontFamily: rawTokens.type.mono }}>
              Avoided false declines
            </div>
            <div className="text-xl font-bold mt-1" style={{ color: p.memory, fontFamily: rawTokens.type.mono }}>
              +{compAB.avoided_false_declines.length}
            </div>
          </div>
          <div className="rounded-lg border p-2.5" style={{ borderColor: p.rule, backgroundColor: p.bg }}>
            <div className="text-[11px] uppercase" style={{ color: p.inkDim, fontFamily: rawTokens.type.mono }}>
              Newly missed frauds
            </div>
            <div className="text-xl font-bold mt-1" style={{ color: p.risk, fontFamily: rawTokens.type.mono }}>
              -{compAB.newly_missed_frauds.length}
            </div>
          </div>
          <div className="rounded-lg border p-2.5" style={{ borderColor: p.rule, backgroundColor: p.bg }}>
            <div className="text-[11px] uppercase" style={{ color: p.inkDim, fontFamily: rawTokens.type.mono }}>
              New false positives
            </div>
            <div className="text-xl font-bold mt-1" style={{ color: p.decision, fontFamily: rawTokens.type.mono }}>
              -{compAB.new_false_positives.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
