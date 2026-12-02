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
    id: "sources",
    label: "1. Live & static sources",
    caption:
      "Events (checkouts, support messages, clicks) and reference data (accounts, merchants, policies) enter through one declarative schema — no bespoke per-source glue.",
  },
  {
    id: "state",
    label: "2. One Python definition",
    caption:
      "You write a single @dataset and @pipeline in Python. Thyme's Rust streaming engine keeps sliding windows continuously up to date for both live serving and historical reads.",
  },
  {
    id: "consumers",
    label: "3. Three model types, one layer",
    caption:
      "Classical ML models, LLM agents, and System One models like Jev all read the exact same entity state — so you can add or swap models without rebuilding your data stack.",
  },
  {
    id: "record",
    label: "4. Defensible decision record",
    caption:
      "Every high-stakes decision keeps its exact input snapshot, model version, probabilities, and policy action, ready for delayed outcome joins, replay, and calibration.",
  },
];

export function OneLayerThreeConsumersExplainer({
  initialTheme = "light",
  controlledBeat,
}: {
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <BlueprintFrame
      title="One Context Layer for Classical ML, LLM Agents, and System One Models"
      sheet="THYME · INTRO · SHEET 1/2"
      beats={BEATS}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
      viewBox="0 0 920 430"
    >
      {({ beat, theme, palette }) => (
        <g>
          {/* Left column: Sources */}
          <BlueprintBox
            x={24}
            y={52}
            w={178}
            h={126}
            title="Live Streams"
            badge="Continuous"
            subtitle="Business Events"
            lines={["CheckoutEvent", "SupportMessage", "SessionClick"]}
            role="stream"
            theme={theme}
            active={beat === 0}
            dimmed={beat === 3}
          />

          <BlueprintBox
            x={24}
            y={212}
            w={178}
            h={126}
            title="Reference Data"
            badge="Dimension"
            subtitle="Static & Slowly Changing"
            lines={["AccountProfile", "MerchantRiskTier", "PolicyRules"]}
            role="neutral"
            theme={theme}
            active={beat === 0}
            dimmed={beat === 3}
          />

          {/* Buses: Sources -> Thyme Engine */}
          <ParticleBus
            d="M 202 115 C 236 115, 236 168, 266 168"
            role="stream"
            theme={theme}
            active={beat >= 0 && beat <= 2}
            dimmed={beat === 3}
            particleCount={2}
            durationSec={1.7}
          />
          <ParticleBus
            d="M 202 275 C 236 275, 236 220, 266 220"
            role="neutral"
            theme={theme}
            active={beat >= 0 && beat <= 2}
            dimmed={beat === 3}
            particleCount={1}
            durationSec={2.3}
          />

          {/* Centre: Thyme Context Layer */}
          <BlueprintBox
            x={266}
            y={104}
            w={222}
            h={180}
            title="Thyme Context Layer"
            badge="Python -> Rust"
            subtitle="One Shared Definition"
            lines={[
              "@dataset + @pipeline",
              "spend_24h, count_1h",
              "contacts_10m, avg_30d",
              "online == offline parity",
              "event & knowledge time",
            ]}
            role="memory"
            theme={theme}
            active={beat === 1}
            dimmed={false}
          />

          {/* Buses: Thyme -> Three Consumers */}
          <ParticleBus
            d="M 488 148 C 526 148, 526 78, 558 78"
            role="memory"
            theme={theme}
            active={beat >= 2}
            dimmed={beat < 2}
            label="<5 ms"
            labelX={522}
            labelY={96}
            particleCount={2}
            durationSec={1.4}
          />
          <ParticleBus
            d="M 488 194 L 558 194"
            role="stream"
            theme={theme}
            active={beat >= 2}
            dimmed={beat < 2}
            particleCount={2}
            durationSec={1.6}
          />
          <ParticleBus
            d="M 488 240 C 526 240, 526 308, 558 308"
            role="decision"
            theme={theme}
            active={beat >= 2}
            dimmed={beat < 2}
            particleCount={2}
            durationSec={1.5}
          />

          {/* Right-centre: Three Consumers */}
          <BlueprintBox
            x={558}
            y={28}
            w={188}
            h={96}
            title="Classical ML"
            badge="Numeric"
            subtitle="Scores & Ranking"
            lines={["fraud_score, rank_p", "sub-5 ms online reads"]}
            role="memory"
            theme={theme}
            active={beat === 2}
            dimmed={beat < 2}
          />

          <BlueprintBox
            x={558}
            y={144}
            w={188}
            h={96}
            title="LLM Agents"
            badge="Reasoning"
            subtitle="Live Entity Facts"
            lines={["compact fresh state", "no stale prompt bloat"]}
            role="stream"
            theme={theme}
            active={beat === 2}
            dimmed={beat < 2}
          />

          <BlueprintBox
            x={558}
            y={260}
            w={188}
            h={96}
            title="System One (Jev)"
            badge="@judge"
            subtitle="Typed Judgments"
            lines={["approve / step_up / block", "calibrated probabilities"]}
            role="decision"
            theme={theme}
            active={beat === 2}
            dimmed={beat < 2}
          />

          {/* Converging buses into Decision Record */}
          <ParticleBus
            d="M 746 76 C 770 76, 770 154, 782 154"
            role="policy"
            theme={theme}
            active={beat === 3}
            dimmed={beat < 3}
            particleCount={1}
            durationSec={1.8}
          />
          <ParticleBus
            d="M 746 192 L 782 192"
            role="policy"
            theme={theme}
            active={beat === 3}
            dimmed={beat < 3}
            particleCount={1}
            durationSec={1.6}
          />
          <ParticleBus
            d="M 746 308 C 770 308, 770 230, 782 230"
            role="policy"
            theme={theme}
            active={beat === 3}
            dimmed={beat < 3}
            particleCount={1}
            durationSec={1.7}
          />

          {/* Far right: Decision Record */}
          <motion.g animate={{ opacity: beat === 3 ? 1 : 0.45 }} transition={{ duration: 0.35 }}>
            <BlueprintBox
              x={782}
              y={108}
              w={120}
              h={168}
              title="Record"
              subtitle="Audit Proof"
              lines={["snapshot", "model ver", "action", "outcomes", "replay"]}
              role="policy"
              theme={theme}
              active={beat === 3}
              dimmed={beat < 3}
            />
          </motion.g>

          {/* Bottom contract strip */}
          <MetricPill
            x={24}
            y={364}
            w={274}
            label="Developer Surface"
            value="1 Python SDK"
            role="stream"
            theme={theme}
          />
          <MetricPill
            x={322}
            y={364}
            w={274}
            label="Online / Offline Parity"
            value="Single Definition"
            role="memory"
            theme={theme}
          />
          <MetricPill
            x={620}
            y={364}
            w={282}
            label="Audit & Evaluation"
            value="Replay + Calibration"
            role="policy"
            theme={theme}
          />
          <text
            x={460}
            y={22}
            textAnchor="middle"
            fill={palette.inkDim}
            fontSize={10.5}
            letterSpacing="0.12em"
            style={{ fontFamily: explainerTokens.type.mono }}
          >
            EVENTS IN · COMPUTED CONTEXT · DEFENSIBLE DECISIONS OUT
          </text>
        </g>
      )}
    </BlueprintFrame>
  );
}
