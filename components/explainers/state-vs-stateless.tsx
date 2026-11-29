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

export interface ArmExampleMetrics {
  armA: { tokens: number; latencyMs: number; takeoverProb: number; action: string };
  armB: { tokens: number; latencyMs: number; takeoverProb: number; action: string };
  armC: { tokens: number; latencyMs: number; takeoverProb: number; action: string };
  txLabel?: string;
  windowSummary?: string;
}

const DEFAULT_METRICS: ArmExampleMetrics = {
  armA: { tokens: 175, latencyMs: 142, takeoverProb: 0.14, action: "approve" },
  armB: { tokens: 340, latencyMs: 151, takeoverProb: 0.84, action: "block" },
  armC: { tokens: 1420, latencyMs: 268, takeoverProb: 0.71, action: "step_up" },
  txLabel: "$14.50 · gas_transport · 23:30",
  windowSummary: "spend_24h=$1,940 · 30d_avg=$42 · step_ups_24h=1",
};

const BEATS = [
  {
    id: "event",
    label: "Incoming checkout",
    caption:
      "A single $14.50 late-night checkout arrives. By itself, the raw event looks indistinguishable from an everyday purchase.",
  },
  {
    id: "arm-a",
    label: "Arm A: Event only",
    caption:
      "Stateless models see only the current event. Without card history or spend velocity, a low-dollar card-testing probe slips past as 'approve'.",
  },
  {
    id: "arm-b",
    label: "Arm B: Thyme state",
    caption:
      "Thyme sends compact, point-in-time windowed aggregates plus prior decision memory (~340 tokens). The takeover signal jumps cleanly without bloating context.",
  },
  {
    id: "arm-c",
    label: "Arm C: Raw history dump",
    caption:
      "Stuffing raw 24-hour transaction JSON inflates input tokens and tail latency — more noise for the model to parse, higher cost, and weaker signal density.",
  },
];

export function StateVsStatelessExplainer({
  metrics = DEFAULT_METRICS,
  initialTheme = "light",
  controlledBeat,
}: {
  metrics?: ArmExampleMetrics;
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <BlueprintFrame
      title="Context Architecture: Stateless vs. Thyme State vs. Raw History"
      sheet="THYME · DECISIONS · SHEET 1/3"
      beats={BEATS}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
      viewBox="0 0 920 430"
    >
      {({ beat, theme, palette }) => (
        <g>
          {/* Incoming Checkout Event */}
          <BlueprintBox
            x={28}
            y={146}
            w={196}
            h={124}
            title="Checkout Event"
            badge="t = 23:30"
            subtitle={metrics.txLabel ?? DEFAULT_METRICS.txLabel}
            lines={["card_id: card_7814", "channel: in_person", "label: fraud (delayed)"]}
            role="stream"
            theme={theme}
            active={beat === 0}
            dimmed={false}
          />

          {/* Buses from Event to Arms A, B, C */}
          <ParticleBus
            d="M 224 176 C 265 176, 265 78, 304 78"
            role="neutral"
            theme={theme}
            active={beat >= 1}
            dimmed={beat > 1 && beat !== 1}
            particleCount={1}
            durationSec={2.4}
          />
          <ParticleBus
            d="M 224 208 L 304 208"
            role="stream"
            theme={theme}
            active={beat >= 2}
            dimmed={beat === 1 || beat === 3}
            particleCount={2}
            durationSec={1.6}
          />
          <ParticleBus
            d="M 224 240 C 265 240, 265 344, 304 344"
            role="decision"
            theme={theme}
            active={beat >= 3}
            dimmed={beat > 0 && beat < 3}
            particleCount={3}
            durationSec={3.0}
          />

          {/* Arm A: Event only */}
          <BlueprintBox
            x={304}
            y={26}
            w={290}
            h={106}
            title="Arm A · Event Only"
            badge={`${metrics.armA.tokens} tok`}
            subtitle="Zero historical windows"
            lines={[
              "state = {amount, merchant, hour}",
              `p(takeover) = ${metrics.armA.takeoverProb.toFixed(2)}  ->  ${metrics.armA.action.toUpperCase()}`,
            ]}
            role="neutral"
            theme={theme}
            active={beat === 1}
            dimmed={beat !== 0 && beat !== 1}
          />

          {/* Arm B: Thyme windowed state + Decision Memory */}
          <BlueprintBox
            x={304}
            y={152}
            w={290}
            h={118}
            title="Arm B · Thyme Windowed State"
            badge={`${metrics.armB.tokens} tok`}
            subtitle="Compact aggregates + Decision Memory"
            lines={[
              metrics.windowSummary ?? DEFAULT_METRICS.windowSummary!,
              `p(takeover) = ${metrics.armB.takeoverProb.toFixed(2)}  ->  ${metrics.armB.action.toUpperCase()}`,
            ]}
            role="stream"
            theme={theme}
            active={beat === 2}
            dimmed={beat !== 0 && beat !== 2}
          />

          {/* Arm C: Raw 24h history dump */}
          <BlueprintBox
            x={304}
            y={290}
            w={290}
            h={112}
            title="Arm C · Raw 24h JSON Dump"
            badge={`${metrics.armC.tokens} tok`}
            subtitle="Unaggregated event list"
            lines={[
              "recent_transactions_24h: [22 raw rows...]",
              `p(takeover) = ${metrics.armC.takeoverProb.toFixed(2)}  ->  ${metrics.armC.action.toUpperCase()}`,
            ]}
            role="decision"
            theme={theme}
            active={beat === 3}
            dimmed={beat !== 0 && beat !== 3}
          />

          {/* Right-hand Live Metric Column */}
          <motion.g
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <text
              x={634}
              y={46}
              fill={palette.inkDim}
              fontSize={10.5}
              letterSpacing="0.12em"
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              ACTIVE ARM READOUT
            </text>

            <MetricPill
              x={634}
              y={60}
              w={256}
              label="Prompt Payload"
              value={
                beat === 1
                  ? `${metrics.armA.tokens} tokens`
                  : beat === 2
                    ? `${metrics.armB.tokens} tokens`
                    : beat === 3
                      ? `${metrics.armC.tokens} tokens`
                      : "Waiting for arm..."
              }
              role={beat === 2 ? "stream" : beat === 3 ? "decision" : "neutral"}
              theme={theme}
            />

            <MetricPill
              x={634}
              y={122}
              w={256}
              label="p50 Model Latency"
              value={
                beat === 1
                  ? `${metrics.armA.latencyMs} ms`
                  : beat === 2
                    ? `${metrics.armB.latencyMs} ms`
                    : beat === 3
                      ? `${metrics.armC.latencyMs} ms`
                      : "—"
              }
              role={beat === 3 ? "risk" : "memory"}
              theme={theme}
            />

            <MetricPill
              x={634}
              y={184}
              w={256}
              label="Takeover Probability"
              value={
                beat === 1
                  ? `${(metrics.armA.takeoverProb * 100).toFixed(0)}%`
                  : beat === 2
                    ? `${(metrics.armB.takeoverProb * 100).toFixed(0)}%`
                    : beat === 3
                      ? `${(metrics.armC.takeoverProb * 100).toFixed(0)}%`
                      : "—"
              }
              role={beat === 2 ? "risk" : beat === 1 ? "neutral" : "decision"}
              theme={theme}
            />

            <MetricPill
              x={634}
              y={246}
              w={256}
              label="Policy Action"
              value={
                beat === 1
                  ? metrics.armA.action.toUpperCase()
                  : beat === 2
                    ? metrics.armB.action.toUpperCase()
                    : beat === 3
                      ? metrics.armC.action.toUpperCase()
                      : "PENDING"
              }
              role={beat === 2 ? "policy" : beat === 1 ? "risk" : "decision"}
              theme={theme}
            />

            {/* Probability Bar */}
            <rect
              x={634}
              y={316}
              width={256}
              height={84}
              rx={10}
              fill={palette.bgRaised}
              stroke={palette.rule}
            />
            <text
              x={646}
              y={336}
              fill={palette.inkDim}
              fontSize={10}
              letterSpacing="0.08em"
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              SIGNAL vs. STEP-UP THRESHOLD (0.55)
            </text>
            <rect x={646} y={352} width={232} height={14} rx={7} fill={palette.bgSunken} />
            <motion.rect
              x={646}
              y={352}
              height={14}
              rx={7}
              fill={beat === 2 ? palette.stream : beat === 3 ? palette.decision : palette.inkFaint}
              animate={{
                width:
                  beat === 1
                    ? 232 * metrics.armA.takeoverProb
                    : beat === 2
                      ? 232 * metrics.armB.takeoverProb
                      : beat === 3
                        ? 232 * metrics.armC.takeoverProb
                        : 12,
              }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            />
            <line
              x1={646 + 232 * 0.55}
              y1={346}
              x2={646 + 232 * 0.55}
              y2={374}
              stroke={palette.risk}
              strokeWidth={1.6}
              strokeDasharray="3 2"
            />
            <text
              x={646}
              y={389}
              fill={palette.inkDim}
              fontSize={10}
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              0.00
            </text>
            <text
              x={646 + 232 * 0.55}
              y={389}
              textAnchor="middle"
              fill={palette.risk}
              fontSize={10}
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              0.55
            </text>
            <text
              x={878}
              y={389}
              textAnchor="end"
              fill={palette.inkDim}
              fontSize={10}
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              1.00
            </text>
          </motion.g>
        </g>
      )}
    </BlueprintFrame>
  );
}
