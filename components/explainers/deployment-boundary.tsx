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
    id: "local",
    label: "1. Local & Self-Host",
    caption:
      "Run the full Thyme stack on a laptop or inside your own cloud. Events, feature state, model keys, and decision records never leave your environment.",
  },
  {
    id: "cloud",
    label: "2. Dedicated Cloud",
    caption:
      "Every paid Cloud workspace gets its own isolated single-tenant compute and storage boundary — never a shared multi-tenant store — with bring-your-own model keys.",
  },
  {
    id: "byoc",
    label: "3. Enterprise VPC (BYOC)",
    caption:
      "For regulated and sovereign workloads, Thyme runs entirely inside your own VPC. Zero customer events or decision records cross out, and serving keeps running if the vendor link stops.",
  },
];

export function DeploymentBoundaryExplainer({
  initialTheme = "light",
  controlledBeat,
}: {
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <BlueprintFrame
      title="Data & Deployment Boundary: Zero Shared Multi-Tenant State"
      sheet="THYME · INTRO · SHEET 2/2"
      beats={BEATS}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
      viewBox="0 0 920 400"
    >
      {({ beat, theme, palette }) => {
        const boundaryTitle =
          beat === 0
            ? "YOUR MACHINE / OWN CLOUD"
            : beat === 1
              ? "DEDICATED SINGLE-TENANT THYME WORKSPACE"
              : "YOUR OWN VPC (SOVEREIGN DATA PLANE)";
        const boundaryRole = beat === 0 ? "stream" : beat === 1 ? "memory" : "policy";
        const boundaryColor =
          beat === 0 ? palette.stream : beat === 1 ? palette.memory : palette.policy;

        return (
          <g>
            {/* Outer Trust Boundary */}
            <motion.rect
              x={36}
              y={34}
              width={624}
              height={278}
              rx={16}
              fill={palette.bgSunken}
              stroke={boundaryColor}
              strokeWidth={2}
              strokeDasharray="6 4"
              animate={{ stroke: boundaryColor }}
              transition={{ duration: 0.35 }}
            />
            <text
              x={54}
              y={58}
              fill={boundaryColor}
              fontSize={11}
              fontWeight={700}
              letterSpacing="0.1em"
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              ISOLATION BOUNDARY · {boundaryTitle}
            </text>

            {/* Inside boundary: Application / Events -> Thyme Engine -> Decision Records */}
            <BlueprintBox
              x={56}
              y={84}
              w={170}
              h={112}
              title="Your Events"
              badge={beat === 1 ? "HTTPS Push" : "Direct"}
              subtitle="App & Streams"
              lines={["payment events", "entity updates", "outcome labels"]}
              role="stream"
              theme={theme}
              active={true}
            />

            <ParticleBus
              d="M 226 140 L 266 140"
              role={boundaryRole}
              theme={theme}
              active={true}
              particleCount={2}
              durationSec={1.5}
            />

            <BlueprintBox
              x={266}
              y={84}
              w={186}
              h={112}
              title="Thyme Stack"
              badge={beat === 1 ? "Isolated Node" : "Full Engine"}
              subtitle="Live State + API"
              lines={[
                "sliding windows",
                "feature serving",
                beat === 1 ? "Rust-only fast path" : "Rust + Python UDFs",
              ]}
              role={boundaryRole}
              theme={theme}
              active={true}
            />

            <ParticleBus
              d="M 452 140 L 490 140"
              role="policy"
              theme={theme}
              active={true}
              particleCount={2}
              durationSec={1.6}
            />

            <BlueprintBox
              x={490}
              y={84}
              w={152}
              h={112}
              title="Records & UI"
              badge="Private"
              subtitle="Audit & Replay"
              lines={["state snapshots", "calibration views", "GDPR erase()"]}
              role="policy"
              theme={theme}
              active={true}
            />

            {/* Model Provider / BYOK box inside bottom of boundary */}
            <BlueprintBox
              x={56}
              y={216}
              w={586}
              h={78}
              title="Model Credentials & Inference"
              badge={beat === 2 ? "VPC / Self-Hosted or BYOK" : "BYOK"}
              subtitle={
                beat === 2
                  ? "Keys stay in your Secrets Manager; optional self-hosted models inside VPC"
                  : "Bring your own provider API keys — never billed or pooled through Thyme"
              }
              lines={[]}
              role="decision"
              theme={theme}
              active={true}
            />

            {/* Right column: External Telemetry / Control Plane */}
            <BlueprintBox
              x={700}
              y={84}
              w={192}
              h={210}
              title="Thyme Control"
              badge={beat === 0 ? "Disconnected" : "Metadata Only"}
              subtitle={beat === 0 ? "No External Link" : "Zero Customer Data"}
              lines={
                beat === 0
                  ? ["telemetry: none", "events: local only", "records: local only", "offline-capable"]
                  : beat === 1
                    ? ["health & uptime", "node count only", "zero shared DB", "EU or US region"]
                    : ["health & version", "zero data egress", "survives link loss", "Helm deployment"]
              }
              role="neutral"
              theme={theme}
              active={false}
              dimmed={beat === 0}
            />

            <ParticleBus
              d="M 660 188 L 700 188"
              role="neutral"
              theme={theme}
              active={beat > 0}
              dimmed={beat === 0}
              label={beat === 0 ? "none" : "health"}
              labelX={680}
              labelY={176}
              particleCount={1}
              durationSec={2.4}
            />

            {/* Bottom summary pills */}
            <MetricPill
              x={36}
              y={332}
              w={274}
              label="Shared Multi-Tenant Store"
              value="Never"
              role="policy"
              theme={theme}
            />
            <MetricPill
              x={324}
              y={332}
              w={274}
              label="Decision Data Residency"
              value={beat === 0 ? "Local / Own Cloud" : beat === 1 ? "Dedicated Stack" : "Customer VPC"}
              role={boundaryRole}
              theme={theme}
            />
            <MetricPill
              x={612}
              y={332}
              w={280}
              label="Best Fit"
              value={beat === 0 ? "Builders & Evals" : beat === 1 ? "Fast Production" : "Regulated / Scale"}
              role="decision"
              theme={theme}
            />
          </g>
        );
      }}
    </BlueprintFrame>
  );
}
