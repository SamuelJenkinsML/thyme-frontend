"use client";

import React from "react";
import rawArtifact from "@/data/benchmarks/decisions-sparkov.json";
import {
  ArmBenchmarkChart,
  type DecisionsBenchmarkArtifact,
} from "./arm-benchmark-chart";
import {
  StateVsStatelessExplainer,
  type ArmExampleMetrics,
} from "./state-vs-stateless";
import type { ExplainerTheme } from "./primitives";

const artifact = rawArtifact as unknown as DecisionsBenchmarkArtifact & {
  exemplars?: Record<
    string,
    {
      newly_caught_frauds?: Array<{
        trans_num: string;
        amount: number;
        category: string;
        hour_of_day: number;
        spend_24h: number;
        avg_amount_30d: number;
        txn_count_1h: number;
        arm_a?: { input_tokens: number; latency_ms: number; takeover_prob: number; action: string };
        arm_b?: { input_tokens: number; latency_ms: number; takeover_prob: number; action: string };
        arm_c?: { input_tokens: number; latency_ms: number; takeover_prob: number; action: string };
      }>;
    }
  >;
};

function buildRealExemplarMetrics(): ArmExampleMetrics | undefined {
  const ex = artifact.exemplars?.jev?.newly_caught_frauds?.[0];
  if (!ex || !ex.arm_a || !ex.arm_b || !ex.arm_c) return undefined;
  return {
    txLabel: `$${ex.amount.toFixed(2)} · ${ex.category} · ${String(ex.hour_of_day).padStart(2, "0")}:00`,
    windowSummary: `spend_24h=$${ex.spend_24h.toLocaleString()} · 30d_avg=$${ex.avg_amount_30d.toFixed(0)}`,
    armA: {
      tokens: ex.arm_a.input_tokens,
      latencyMs: Math.round(ex.arm_a.latency_ms),
      takeoverProb: ex.arm_a.takeover_prob,
      action: ex.arm_a.action,
    },
    armB: {
      tokens: ex.arm_b.input_tokens,
      latencyMs: Math.round(ex.arm_b.latency_ms),
      takeoverProb: ex.arm_b.takeover_prob,
      action: ex.arm_b.action,
    },
    armC: {
      tokens: ex.arm_c.input_tokens,
      latencyMs: Math.round(ex.arm_c.latency_ms),
      takeoverProb: ex.arm_c.takeover_prob,
      action: ex.arm_c.action,
    },
  };
}

export function SparkovStateExplainer({
  initialTheme = "light",
  controlledBeat,
}: {
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <StateVsStatelessExplainer
      metrics={buildRealExemplarMetrics()}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
    />
  );
}

export function SparkovBenchmarkChart() {
  return <ArmBenchmarkChart data={artifact} />;
}
