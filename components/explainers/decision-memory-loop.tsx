"use client";

import React from "react";
import {
  BlueprintBox,
  BlueprintFrame,
  ExplainerTheme,
  ParticleBus,
} from "./primitives";

const BEATS = [
  {
    id: "ingest",
    label: "1. Stream → Rust windows",
    caption:
      "Every checkout event streams through Kafka/Kinesis into Thyme's Rust engine, updating sliding 1h, 24h, and 30d RocksDB aggregates in milliseconds.",
  },
  {
    id: "judge",
    label: "2. @judge + @policy",
    caption:
      "Query Server renders the canonical state, calls Jev or d3-flash inside budget_ms, and evaluates the deterministic @policy rules to choose approve, step_up, or block.",
  },
  {
    id: "memory",
    label: "3. Synchronous record & memory",
    caption:
      "Before returning to the caller, Thyme writes the decision record to Kafka. That stream feeds both Iceberg (audit/backtests) and live Decision Memory (prior_step_ups_24h).",
  },
  {
    id: "calibration",
    label: "4. Delayed outcomes & calibration",
    caption:
      "When chargebacks arrive days later on decision_outcomes, Thyme's streaming calibration_pipeline joins them by decision_id and updates live Brier, ECE, and Grafana drift alerts.",
  },
];

export function DecisionMemoryLoopExplainer({
  initialTheme = "light",
  controlledBeat,
}: {
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <BlueprintFrame
      title="Closed-Loop Production Decisions: Features, Memory & Live Calibration"
      sheet="THYME · DECISIONS · SHEET 3/3"
      beats={BEATS}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
      viewBox="0 0 920 430"
    >
      {({ beat, theme }) => (
        <g>
          {/* Top row: Stream -> Engine -> Query Server -> Policy */}
          <BlueprintBox
            x={26}
            y={42}
            w={186}
            h={118}
            title="Event Stream"
            badge="Kafka / Kinesis"
            subtitle="CheckoutEvent"
            lines={["card_id, amount", "merchant, category", "hour, distance_km"]}
            role="stream"
            theme={theme}
            active={beat === 0}
            dimmed={beat > 1}
          />

          <ParticleBus
            d="M 212 100 L 260 100"
            role="stream"
            theme={theme}
            active={beat === 0 || beat === 2}
            dimmed={beat === 3}
            particleCount={2}
            durationSec={1.5}
          />

          <BlueprintBox
            x={260}
            y={42}
            w={196}
            h={118}
            title="Rust Engine"
            badge="RocksDB"
            subtitle="CardRiskFeatures"
            lines={["txn_count_1h / 24h", "spend_24h, avg_30d", "prior_step_ups_24h"]}
            role="memory"
            theme={theme}
            active={beat === 0 || beat === 2}
            dimmed={beat === 3}
          />

          <ParticleBus
            d="M 456 100 L 504 100"
            role="memory"
            theme={theme}
            active={beat === 1}
            dimmed={beat === 3}
            particleCount={2}
            durationSec={1.4}
          />

          <BlueprintBox
            x={504}
            y={42}
            w={196}
            h={118}
            title="Query Server"
            badge="@judge"
            subtitle="System One Call"
            lines={["jev-1.14.0 / d3-flash", "canonical state bytes", "budget_ms = 400"]}
            role="decision"
            theme={theme}
            active={beat === 1}
            dimmed={beat === 0 || beat === 3}
          />

          <ParticleBus
            d="M 700 100 L 742 100"
            role="decision"
            theme={theme}
            active={beat === 1 || beat === 2}
            dimmed={beat === 0 || beat === 3}
            particleCount={1}
            durationSec={1.3}
          />

          <BlueprintBox
            x={742}
            y={42}
            w={154}
            h={118}
            title="Policy Gate"
            badge="@policy"
            subtitle="Deterministic"
            lines={["block / step_up", "approve + fallback", "Idempotency-Key"]}
            role="policy"
            theme={theme}
            active={beat === 1 || beat === 2}
            dimmed={beat === 0 || beat === 3}
          />

          {/* Feedback loop: Policy -> decision_records -> Engine (Decision Memory) */}
          <ParticleBus
            d="M 818 160 L 818 228 L 574 228"
            role="policy"
            theme={theme}
            active={beat >= 2}
            dimmed={beat < 2}
            label="sync write"
            labelX={730}
            labelY={218}
            particleCount={2}
            durationSec={1.9}
          />

          <BlueprintBox
            x={354}
            y={192}
            w={220}
            h={98}
            title="decision_records"
            badge="Kafka -> Iceberg"
            subtitle="Immutable Audit Log"
            lines={["state_sha256 + known_at", "probabilities + action"]}
            role="policy"
            theme={theme}
            active={beat === 2}
            dimmed={beat < 2}
          />

          {/* Decision Memory feedback arrow into Rust Engine */}
          <ParticleBus
            d="M 354 228 L 314 228 L 314 160"
            role="stream"
            theme={theme}
            active={beat === 2}
            dimmed={beat !== 2}
            label="Decision Memory"
            labelX={246}
            labelY={204}
            particleCount={2}
            durationSec={1.8}
          />

          {/* Bottom row: Delayed outcomes + Calibration Pipeline */}
          <BlueprintBox
            x={26}
            y={296}
            w={242}
            h={106}
            title="decision_outcomes"
            badge="Hours / Days Later"
            subtitle="Chargebacks & Disputes"
            lines={["decision_id + card_id", "outcome: fraud | legit"]}
            role="risk"
            theme={theme}
            active={beat === 3}
            dimmed={beat !== 3}
          />

          <ParticleBus
            d="M 268 349 L 552 349"
            role="risk"
            theme={theme}
            active={beat === 3}
            dimmed={beat !== 3}
            label="temporal join on decision_id"
            labelX={410}
            labelY={338}
            particleCount={2}
            durationSec={2.0}
          />

          <ParticleBus
            d="M 464 290 L 464 349"
            role="policy"
            theme={theme}
            active={beat === 3}
            dimmed={beat !== 3}
            particleCount={1}
            durationSec={1.8}
          />

          <BlueprintBox
            x={552}
            y={296}
            w={344}
            h={106}
            title="calibration_pipeline"
            badge="Grafana + /decisions"
            subtitle="Live Brier, ECE & Drift Alerts"
            lines={["10-band precision + sample counts", "Fires ThymeDecisionCalibrationDrift"]}
            role="memory"
            theme={theme}
            active={beat === 3}
            dimmed={beat !== 3}
          />
        </g>
      )}
    </BlueprintFrame>
  );
}
