"use client";

import React from "react";
import { motion } from "motion/react";
import {
  BlueprintBox,
  BlueprintFrame,
  ExplainerTheme,
  MetricPill,
  ParticleBus,
  explainerTokens,
} from "./primitives";

const BEATS = [
  {
    id: "stateless",
    label: "1. Stateless event only",
    caption:
      "Passing only the current event keeps payloads tiny, but the System One model has zero baseline for the entity. It cannot tell a normal £400 regular from an account takeover.",
  },
  {
    id: "rot",
    label: "2. Raw history dump (context rot)",
    caption:
      "Dumping dozens of raw rows or stale facts into state bloats tokens, stretches tail latency, and degrades judgment — a single obsolete or noisy entry pulls confidence off target.",
  },
  {
    id: "windowed",
    label: "3. Compact windowed state",
    caption:
      "Thyme pre-computes concise sliding aggregates and prior decision memory. Every token carries dense behavioural signal inside a bounded latency budget.",
  },
  {
    id: "measured",
    label: "4. Measured payoff on Jev 1.14",
    caption:
      "On our 1,000-transaction public card-fraud benchmark, compact Thyme state lifted Jev AUROC from 0.833 to 0.936 and beat raw 24h JSON dumps by +7.7 AUROC points and +88% net value.",
  },
];

export function ContextRotExplainer({
  initialTheme = "light",
  controlledBeat,
}: {
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <BlueprintFrame
      title="Signal Density vs. Context Rot in Fast Decision Models"
      sheet="THYME · SYSTEM ONE · SHEET 1/2"
      beats={BEATS}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
      viewBox="0 0 920 420"
    >
      {({ beat, theme, palette }) => {
        const signalPct = beat === 0 ? 0.28 : beat === 1 ? 0.56 : beat === 2 ? 0.92 : 0.94;
        const noisePct = beat === 0 ? 0.08 : beat === 1 ? 0.86 : beat === 2 ? 0.12 : 0.1;
        const meterColor =
          beat === 0 ? palette.inkFaint : beat === 1 ? palette.risk : palette.stream;

        return (
          <g>
            {/* Left: Payload Shape Box */}
            <BlueprintBox
              x={28}
              y={44}
              w={348}
              h={230}
              title={
                beat === 0
                  ? "Stateless Payload"
                  : beat === 1
                    ? "Raw History Dump (Noisy)"
                    : "Thyme Compact State"
              }
              badge={beat === 0 ? "Too Sparse" : beat === 1 ? "Context Rot" : "High Signal"}
              subtitle={
                beat === 0
                  ? "Only the incoming event"
                  : beat === 1
                    ? "Unfiltered event list + stale rows"
                    : "Computed sliding windows + memory"
              }
              lines={
                beat === 0
                  ? [
                      '{ "amount": 322.47,',
                      '  "merchant": "grocery_pos",',
                      '  "hour": 23 }',
                      "",
                      "// Missing: 24h velocity,",
                      "// 30d baseline, prior step-ups",
                    ]
                  : beat === 1
                    ? [
                        '{ "amount": 322.47, "raw_24h": [',
                        '  {"ts": "08:12", "amt": 14.20, ...},',
                        '  {"ts": "09:44", "amt": 6.50, ...},',
                        '  {"ts": "11:03", "amt": 210.00, ...},',
                        '  ... 22 unaggregated JSON rows ...',
                        "] }  // model must do mental arithmetic",
                      ]
                    : [
                        '{ "amount": 322.47,',
                        '  "txn_count_1h": 4,',
                        '  "spend_24h": 5843.78,',
                        '  "avg_amount_30d": 187.04,',
                        '  "amount_vs_30d_avg": 1.72,',
                        '  "prior_step_ups_24h": 1 }',
                      ]
              }
              role={beat === 0 ? "neutral" : beat === 1 ? "risk" : "stream"}
              theme={theme}
              active={true}
            />

            {/* Bus to Model */}
            <ParticleBus
              d="M 376 158 L 444 158"
              role={beat === 0 ? "neutral" : beat === 1 ? "risk" : "stream"}
              theme={theme}
              active={true}
              particleCount={beat === 1 ? 4 : 2}
              durationSec={beat === 1 ? 2.6 : 1.4}
            />

            {/* Centre-Right: System One Forward Pass */}
            <BlueprintBox
              x={444}
              y={44}
              w={220}
              h={230}
              title="System One Model"
              badge="1 Forward Pass"
              subtitle="Typed Probabilities"
              lines={[
                "no chain-of-thought text",
                "typed choices & scores",
                "bounded latency budget",
                "",
                beat === 0
                  ? "p(takeover) = 0.09 (blind)"
                  : beat === 1
                    ? "p(takeover) = 0.61 (noisy)"
                    : "p(takeover) = 0.93 (sharp)",
              ]}
              role={beat === 1 ? "decision" : beat >= 2 ? "memory" : "neutral"}
              theme={theme}
              active={true}
            />

            {/* Far right: Signal vs Noise Meters */}
            <rect
              x={684}
              y={44}
              width={210}
              height={230}
              rx={12}
              fill={palette.bgRaised}
              stroke={palette.rule}
              strokeWidth={1.2}
            />
            <text
              x={698}
              y={70}
              fill={palette.inkDim}
              fontSize={10}
              fontWeight={700}
              letterSpacing="0.1em"
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              SIGNAL DENSITY
            </text>
            <rect x={698} y={82} width={182} height={14} rx={7} fill={palette.bgSunken} />
            <motion.rect
              x={698}
              y={82}
              height={14}
              rx={7}
              fill={meterColor}
              animate={{ width: Math.round(182 * signalPct) }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            />
            <text
              x={698}
              y={114}
              fill={palette.ink}
              fontSize={11.5}
              fontWeight={600}
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              {beat === 0 ? "Low (no baseline)" : beat === 1 ? "Diluted by noise" : "Dense & bounded"}
            </text>

            <text
              x={698}
              y={152}
              fill={palette.inkDim}
              fontSize={10}
              fontWeight={700}
              letterSpacing="0.1em"
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              CONTEXT ROT / NOISE
            </text>
            <rect x={698} y={164} width={182} height={14} rx={7} fill={palette.bgSunken} />
            <motion.rect
              x={698}
              y={164}
              height={14}
              rx={7}
              fill={beat === 1 ? palette.risk : palette.inkFaint}
              animate={{ width: Math.round(182 * noisePct) }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            />
            <text
              x={698}
              y={196}
              fill={palette.inkDim}
              fontSize={11.5}
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              {beat === 1 ? "High (token bloat)" : "Minimal"}
            </text>

            <text
              x={698}
              y={236}
              fill={palette.inkDim}
              fontSize={10}
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              OUTCOME ON CASE STUDY
            </text>
            <text
              x={698}
              y={256}
              fill={beat >= 2 ? palette.stream : beat === 1 ? palette.decision : palette.risk}
              fontSize={13}
              fontWeight={700}
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              {beat === 0 ? "Missed fraud" : beat === 1 ? "Uncertain step-up" : "Decisive block"}
            </text>

            {/* Bottom measured comparison pills */}
            <MetricPill
              x={28}
              y={306}
              w={274}
              label="Jev 1.14 AUROC (Sparkov n=1k)"
              value={beat === 0 ? "0.833" : beat === 1 ? "0.859" : "0.936 (+10.3)"}
              role={beat >= 2 ? "stream" : beat === 1 ? "decision" : "neutral"}
              theme={theme}
            />
            <MetricPill
              x={322}
              y={306}
              w={274}
              label="Jev 1.14 Brier Score (Lower Better)"
              value={beat === 0 ? "0.1768" : beat === 1 ? "0.1263" : "0.0901 (-49%)"}
              role={beat >= 2 ? "memory" : "neutral"}
              theme={theme}
            />
            <MetricPill
              x={616}
              y={306}
              w={278}
              label="p50 Latency Added Over Stateless"
              value={beat === 0 ? "Baseline (136ms)" : beat === 1 ? "Higher tail risk" : "+1.6 ms (138ms)"}
              role={beat >= 2 ? "policy" : beat === 1 ? "risk" : "neutral"}
              theme={theme}
            />
          </g>
        );
      }}
    </BlueprintFrame>
  );
}
