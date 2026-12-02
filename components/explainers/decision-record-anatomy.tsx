"use client";

import React from "react";
import {
  BlueprintBox,
  BlueprintFrame,
  ExplainerTheme,
  MetricPill,
  ParticleBus,
} from "./primitives";

const BEATS = [
  {
    id: "snapshot",
    label: "1. Input snapshot & known_at",
    caption:
      "Every decision record seals the exact canonical state the model received, its content hash, and the knowledge-time timestamp — so late data can never rewrite what the agent saw.",
  },
  {
    id: "judgment",
    label: "2. Typed question & probabilities",
    caption:
      "Because neural models are stochastic, rerunning a prompt weeks later proves nothing. Thyme stores the exact question, model version, and returned probability distribution.",
  },
  {
    id: "policy",
    label: "3. Deterministic policy & safety",
    caption:
      "Business rules stay deterministic Python outside the model: thresholds, safe timeout fallbacks, and Idempotency-Key deduplication are all captured alongside the final action.",
  },
  {
    id: "outcomes",
    label: "4. Delayed outcomes, replay & calibration",
    caption:
      "When chargebacks or dispute outcomes arrive days later, Thyme joins them by decision_id — powering offline policy replay before model swaps and live Brier / ECE calibration tracking.",
  },
];

export function DecisionRecordAnatomyExplainer({
  initialTheme = "light",
  controlledBeat,
}: {
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <BlueprintFrame
      title="Anatomy of a Defensible Decision Record"
      sheet="THYME · SYSTEM ONE · SHEET 2/2"
      beats={BEATS}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
      viewBox="0 0 920 430"
    >
      {({ beat, theme }) => (
        <g>
          {/* Top-left: Input Snapshot */}
          <BlueprintBox
            x={26}
            y={34}
            w={416}
            h={146}
            title="1 · Sealed Input Snapshot"
            badge="Immutable"
            subtitle="What the model actually saw"
            lines={[
              "decision_id:  dec_01JX8N4...",
              "known_at:     2026-11-29T23:30:00Z",
              "state_sha256: 46f6fa87c9b2...",
              "state:        {spend_24h: 5843.78, avg_30d: 187.04, ...}",
            ]}
            role="stream"
            theme={theme}
            active={beat === 0}
            dimmed={beat !== 0 && beat !== 3}
          />

          <ParticleBus
            d="M 442 106 L 478 106"
            role="decision"
            theme={theme}
            active={beat >= 1}
            dimmed={beat === 0}
            particleCount={1}
            durationSec={1.4}
          />

          {/* Top-right: Model Judgment */}
          <BlueprintBox
            x={478}
            y={34}
            w={416}
            h={146}
            title="2 · Stochastic Judgment"
            badge="Stored, Not Guessed"
            subtitle="Exact model version & probabilities"
            lines={[
              "provider:     jev · model: jev-1.14.0",
              "question:     risk(legit | card_testing | takeover)",
              "probs:        {takeover: 0.93, legit: 0.05, ...}",
              "latency_ms:   148.1 · fallback_used: false",
            ]}
            role="decision"
            theme={theme}
            active={beat === 1}
            dimmed={beat !== 1 && beat !== 3}
          />

          {/* Vertical connector */}
          <ParticleBus
            d="M 686 180 L 686 210"
            role="policy"
            theme={theme}
            active={beat >= 2}
            dimmed={beat < 2}
            particleCount={1}
            durationSec={1.3}
          />

          {/* Bottom-right: Deterministic Policy */}
          <BlueprintBox
            x={478}
            y={210}
            w={416}
            h={136}
            title="3 · Deterministic Policy Gate"
            badge="@policy"
            subtitle="Explicit business rule & idempotency"
            lines={[
              "policy_ver:   checkout_policy_v3",
              "action:       BLOCK  (rule: takeover >= 0.85)",
              "idempotency:  tx_000775d7 (deduped safely)",
              "fallback:     STEP_UP if deadline_ms exceeded",
            ]}
            role="policy"
            theme={theme}
            active={beat === 2}
            dimmed={beat < 2}
          />

          {/* Horizontal connector back to Delayed Outcomes & Replay */}
          <ParticleBus
            d="M 478 278 L 442 278"
            role="memory"
            theme={theme}
            active={beat === 3}
            dimmed={beat < 3}
            particleCount={2}
            durationSec={1.6}
          />

          {/* Bottom-left: Delayed Outcomes + Replay */}
          <BlueprintBox
            x={26}
            y={210}
            w={416}
            h={136}
            title="4 · Delayed Outcome & Replay"
            badge="Days Later"
            subtitle="Close the loop without touching live traffic"
            lines={[
              "outcome:      confirmed_fraud (joined on decision_id)",
              "calibration:  live Brier + 10-bin ECE drift alerts",
              "replay:       test new model / threshold on old moments",
              "privacy:      client.erase(entity_id) removes PII cleanly",
            ]}
            role="memory"
            theme={theme}
            active={beat === 3}
            dimmed={beat < 3}
          />

          {/* Bottom value strip */}
          <MetricPill
            x={26}
            y={364}
            w={274}
            label="Audit Question"
            value="Exact Snapshot"
            role="stream"
            theme={theme}
          />
          <MetricPill
            x={322}
            y={364}
            w={274}
            label="Model Upgrades"
            value="Offline Replay"
            role="memory"
            theme={theme}
          />
          <MetricPill
            x={618}
            y={364}
            w={276}
            label="Confidence Check"
            value="Live Calibration"
            role="policy"
            theme={theme}
          />
        </g>
      )}
    </BlueprintFrame>
  );
}
