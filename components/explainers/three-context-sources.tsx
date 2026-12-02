"use client";

import React from "react";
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
    id: "request",
    label: "1. Live decision arrives",
    caption:
      "Customer c123 requests a £240 payment at 10:00 UTC. Whether the consumer is a fraud model, a System One judge, or an LLM support agent, it needs three distinct kinds of context.",
  },
  {
    id: "rag",
    label: "2. Document retrieval (RAG)",
    caption:
      "RAG excels at unstructured prose: 'Which risk policy applies to £240 disputes?' It cannot guarantee exact rolling counts or sums over a live event stream.",
  },
  {
    id: "tools",
    label: "3. Transactional lookups",
    caption:
      "A direct database or API tool answers authoritative current state: 'Is this account restricted right now?' It does not give you fast sliding windows or point-in-time history for evaluation.",
  },
  {
    id: "features",
    label: "4. Computed live features",
    caption:
      "A feature platform answers behavioural state: '2 prior payment requests totalling £80 in the last hour.' One definition serves classical ML, Jev, and LLM agents — and replays cleanly offline.",
  },
];

export function ThreeContextSourcesExplainer({
  initialTheme = "light",
  controlledBeat,
}: {
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <BlueprintFrame
      title="Three Kinds of Context: Why Features Sit Beside RAG and Tools"
      sheet="THYME · CONTEXT · SHEET 1/2"
      beats={BEATS}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
      viewBox="0 0 920 430"
    >
      {({ beat, theme, palette }) => (
        <g>
          {/* Left: Incoming Decision Event */}
          <BlueprintBox
            x={24}
            y={144}
            w={190}
            h={130}
            title="Live Request"
            badge="10:00 UTC"
            subtitle="Customer c123"
            lines={["payment_id: p4", "amount: £240.00", "action: release / review"]}
            role="stream"
            theme={theme}
            active={beat === 0}
            dimmed={false}
          />

          {/* Three Buses */}
          <ParticleBus
            d="M 214 176 C 254 176, 254 84, 292 84"
            role="neutral"
            theme={theme}
            active={beat === 1}
            dimmed={beat > 0 && beat !== 1}
            particleCount={2}
            durationSec={1.9}
          />
          <ParticleBus
            d="M 214 209 L 292 209"
            role="decision"
            theme={theme}
            active={beat === 2}
            dimmed={beat > 0 && beat !== 2}
            particleCount={2}
            durationSec={1.7}
          />
          <ParticleBus
            d="M 214 242 C 254 242, 254 334, 292 334"
            role="stream"
            theme={theme}
            active={beat === 3}
            dimmed={beat > 0 && beat !== 3}
            particleCount={2}
            durationSec={1.4}
          />

          {/* Middle column: Three Context Sources */}
          <BlueprintBox
            x={292}
            y={28}
            w={316}
            h={108}
            title="1. Document Retrieval (RAG)"
            badge="Unstructured"
            subtitle="Which written policy applies?"
            lines={[
              "returns: Risk Handbook §4.2 prose",
              "limit: not exact for rolling counts/sums",
            ]}
            role="neutral"
            theme={theme}
            active={beat === 1}
            dimmed={beat !== 0 && beat !== 1}
          />

          <BlueprintBox
            x={292}
            y={154}
            w={316}
            h={108}
            title="2. Transactional Tools"
            badge="Current Row"
            subtitle="Is this account restricted now?"
            lines={[
              "returns: account_status = ACTIVE",
              "limit: no point-in-time eval history",
            ]}
            role="decision"
            theme={theme}
            active={beat === 2}
            dimmed={beat !== 0 && beat !== 2}
          />

          <BlueprintBox
            x={292}
            y={280}
            w={316}
            h={118}
            title="3. Computed Live Features (Thyme)"
            badge="Streaming State"
            subtitle="What activity preceded this request?"
            lines={[
              "prior_requests_1h: 2 · prior_spend_1h: £80",
              "same definition online, offline & in evals",
              "shared by ML, System One (Jev) & agents",
            ]}
            role="stream"
            theme={theme}
            active={beat === 3}
            dimmed={beat !== 0 && beat !== 3}
          />

          {/* Right: Converging to Consumer Readout */}
          <ParticleBus
            d="M 608 82 C 636 82, 636 164, 662 164"
            role="neutral"
            theme={theme}
            active={beat === 1}
            dimmed={beat !== 1}
            particleCount={1}
            durationSec={1.8}
          />
          <ParticleBus
            d="M 608 208 L 662 208"
            role="decision"
            theme={theme}
            active={beat === 2}
            dimmed={beat !== 2}
            particleCount={1}
            durationSec={1.8}
          />
          <ParticleBus
            d="M 608 338 C 636 338, 636 252, 662 252"
            role="stream"
            theme={theme}
            active={beat === 3}
            dimmed={beat !== 3}
            particleCount={2}
            durationSec={1.5}
          />

          <text
            x={662}
            y={54}
            fill={palette.inkDim}
            fontSize={10.5}
            letterSpacing="0.12em"
            style={{ fontFamily: explainerTokens.type.mono }}
          >
            FIT CHECK
          </text>

          <MetricPill
            x={662}
            y={68}
            w={234}
            label="Exact Sliding Windows"
            value={beat === 1 ? "No (chunks)" : beat === 2 ? "Slow OLTP scan" : beat === 3 ? "Yes (<5 ms)" : "Compare →"}
            role={beat === 3 ? "stream" : beat === 1 ? "risk" : "neutral"}
            theme={theme}
          />
          <MetricPill
            x={662}
            y={132}
            w={234}
            label="Historical Replay Parity"
            value={beat === 1 ? "Unversioned" : beat === 2 ? "Overwritten" : beat === 3 ? "Bitemporal" : "Compare →"}
            role={beat === 3 ? "memory" : beat === 2 ? "risk" : "neutral"}
            theme={theme}
          />
          <MetricPill
            x={662}
            y={196}
            w={234}
            label="Shared Across Models"
            value={beat === 1 ? "LLMs only" : beat === 2 ? "Per-tool code" : beat === 3 ? "ML + Jev + LLM" : "Compare →"}
            role={beat === 3 ? "policy" : "neutral"}
            theme={theme}
          />
          <MetricPill
            x={662}
            y={260}
            w={234}
            label="Best Used For"
            value={beat === 1 ? "Policies & Docs" : beat === 2 ? "Live Row State" : beat === 3 ? "Entity Behaviour" : "All Three"}
            role={beat === 1 ? "neutral" : beat === 2 ? "decision" : "stream"}
            theme={theme}
          />
        </g>
      )}
    </BlueprintFrame>
  );
}
