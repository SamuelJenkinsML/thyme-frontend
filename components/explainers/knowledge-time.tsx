"use client";

import React from "react";
import { motion } from "motion/react";
import {
  BlueprintBox,
  BlueprintFrame,
  ExplainerTheme,
  ParticleBus,
  explainerTokens,
} from "./primitives";

const BEATS = [
  {
    id: "live",
    label: "Live decision at 23:30",
    caption:
      "At 23:30 UTC, Thyme serves spend_24h = $880 from its live feature store and records the exact decision snapshot alongside commit timestamp known_at = 23:30.",
  },
  {
    id: "late",
    label: "Late event arrives at 23:45",
    caption:
      "Fifteen minutes later, an offline POS settlement arrives late with event_time = 23:15 ($320). Thyme appends a new bitemporal record stamped known_at = 23:45 without overwriting history.",
  },
  {
    id: "event-time",
    label: "Event-time replay (hindsight)",
    caption:
      "A standard as_of='event' query reconstructs spend_24h = $1,200 — leaking information the live agent could not possibly have known at 23:30.",
  },
  {
    id: "knowledge-time",
    label: "Knowledge-time replay (as_of='known')",
    caption:
      "Thyme's as_of='known' filters history by known_at <= 23:30, reproducing spend_24h = $880 byte-for-byte so backtests and audits stay honest.",
  },
];

export function KnowledgeTimeExplainer({
  initialTheme = "light",
  controlledBeat,
}: {
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <BlueprintFrame
      title="Bitemporal Replay: Event Time vs. Knowledge Time (as_of='known')"
      sheet="THYME · DECISIONS · SHEET 2/3"
      beats={BEATS}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
      viewBox="0 0 920 400"
    >
      {({ beat, theme, palette }) => (
        <g>
          {/* Timeline axis */}
          <line x1={60} y1={108} x2={860} y2={108} stroke={palette.ink} strokeWidth={2} />
          {[
            { x: 140, t: "23:10", label: "Tx #1 ($880)" },
            { x: 340, t: "23:15", label: "Late POS ($320)" },
            { x: 540, t: "23:30", label: "Live Decision" },
            { x: 760, t: "23:45", label: "Late Row Committed" },
          ].map((pt, idx) => {
            const isLate = idx === 1 || idx === 3;
            const visible = idx !== 1 && idx !== 3 ? true : beat >= 1;
            return (
              <motion.g key={pt.t} animate={{ opacity: visible ? 1 : 0.2 }}>
                <circle
                  cx={pt.x}
                  cy={108}
                  r={7}
                  fill={isLate ? palette.decision : idx === 2 ? palette.leaf : palette.memory}
                  stroke={palette.bg}
                  strokeWidth={2}
                />
                <text
                  x={pt.x}
                  y={84}
                  textAnchor="middle"
                  fill={palette.ink}
                  fontSize={12}
                  fontWeight={700}
                  style={{ fontFamily: explainerTokens.type.mono }}
                >
                  {pt.t}
                </text>
                <text
                  x={pt.x}
                  y={132}
                  textAnchor="middle"
                  fill={palette.inkDim}
                  fontSize={11}
                  style={{ fontFamily: explainerTokens.type.body }}
                >
                  {pt.label}
                </text>
              </motion.g>
            );
          })}

          {/* Arc showing late arrival back-dating */}
          <ParticleBus
            d="M 760 100 C 680 28, 430 28, 345 100"
            role="decision"
            theme={theme}
            active={beat >= 1}
            dimmed={beat === 0}
            label="arrives at 23:45, event_time = 23:15"
            labelX={555}
            labelY={42}
            particleCount={2}
            durationSec={2.4}
          />

          {/* Live Decision Record */}
          <BlueprintBox
            x={48}
            y={178}
            w={256}
            h={174}
            title="Live Decision Record"
            badge="23:30 UTC"
            subtitle="Recorded synchronously"
            lines={[
              "decision_id: dec_01JX...",
              "spend_24h:   $880.00",
              "known_at:    23:30:00Z",
              "action:      STEP_UP",
              "sha256:      46f6fa87...",
            ]}
            role="stream"
            theme={theme}
            active={beat === 0}
            dimmed={beat === 2}
          />

          {/* Event Time Box (Hindsight leak) */}
          <BlueprintBox
            x={332}
            y={178}
            w={256}
            h={174}
            title="as_of='event' (Hindsight)"
            badge="LEAKS LATE DATA"
            subtitle="Includes 23:15 POS row"
            lines={[
              "filter: event_time <= 23:30",
              "spend_24h:   $1,200.00",
              "matches live: NO (+$320)",
              "backtest bias: CONTAMINATED",
            ]}
            role="risk"
            theme={theme}
            active={beat === 2}
            dimmed={beat !== 2}
          />

          {/* Knowledge Time Box (Exact replay) */}
          <BlueprintBox
            x={616}
            y={178}
            w={256}
            h={174}
            title="as_of='known' (Bitemporal)"
            badge="EXACT MATCH"
            subtitle="Respects commit horizon"
            lines={[
              "filter: event <= 23:30",
              "   AND known_at <= 23:30",
              "spend_24h:   $880.00",
              "matches live: 100% BYTE-EXACT",
            ]}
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
