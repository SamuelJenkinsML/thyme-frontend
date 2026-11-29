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
    id: "day-1",
    label: "1. Day 1 prototype",
    caption:
      "Day 1 looks deceptively clean: one database query and one model or agent. It is easy to convince yourself you do not need a feature platform.",
  },
  {
    id: "month-3",
    label: "2. Bespoke sources & no SDK",
    caption:
      "By month three, streaming events and static tables each have bespoke connectors. Data scientists write offline SQL; engineers re-implement online workers in another language.",
  },
  {
    id: "month-12",
    label: "3. Disparate tools, not a platform",
    caption:
      "By year one you own a brittle tangle: no unifying SDK, no feature lifecycle or ownership, painful developer UX, zero staleness observability, and silent train/serve skew.",
  },
  {
    id: "thyme",
    label: "4. Collapsed into Thyme",
    caption:
      "Thyme replaces the bespoke glue with one declarative Python contract: unified streaming and static sources, versioned lifecycle, built-in observability, and identical online/offline semantics.",
  },
];

export function DiyGlueExplosionExplainer({
  initialTheme = "light",
  controlledBeat,
}: {
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <BlueprintFrame
      title="Day 1 vs. Day 100: How Home-Grown Feature Stacks Turn Into Glue"
      sheet="THYME · BUY VS BUILD · SHEET 1/2"
      beats={BEATS}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
      viewBox="0 0 920 430"
    >
      {({ beat, theme, palette }) => (
        <g>
          {/* Beat 0: Simple Day 1 */}
          {beat === 0 && (
            <g>
              <BlueprintBox
                x={140}
                y={128}
                w={230}
                h={126}
                title="App Database"
                badge="Day 1"
                subtitle="One SQL Query"
                lines={["SELECT count(*)", "FROM orders", "WHERE user_id = ?"]}
                role="neutral"
                theme={theme}
                active={true}
              />
              <ParticleBus
                d="M 370 191 L 520 191"
                role="stream"
                theme={theme}
                active={true}
                label="looks easy"
                labelX={445}
                labelY={178}
                particleCount={2}
                durationSec={1.8}
              />
              <BlueprintBox
                x={520}
                y={128}
                w={250}
                h={126}
                title="First Model / Agent"
                badge="Shipped"
                subtitle="Single Use Case"
                lines={["1 team, 1 consumer", "low traffic, no backfills", "nobody asks about skew yet"]}
                role="stream"
                theme={theme}
                active={true}
              />
            </g>
          )}

          {/* Beat 1 & 2: Escalating DIY Glue */}
          {(beat === 1 || beat === 2) && (
            <g>
              <BlueprintBox
                x={24}
                y={34}
                w={176}
                h={92}
                title="Stream Source A"
                badge="Bespoke #1"
                subtitle="Custom Consumer"
                lines={["manual window cache", "different schema"]}
                role="decision"
                theme={theme}
                active={beat === 1}
              />
              <BlueprintBox
                x={24}
                y={146}
                w={176}
                h={92}
                title="Static Table B"
                badge="Bespoke #2"
                subtitle="Nightly Cron Sync"
                lines={["hours-old snapshot", "silent null spikes"]}
                role="risk"
                theme={theme}
                active={beat === 1}
              />
              <BlueprintBox
                x={24}
                y={258}
                w={176}
                h={92}
                title="Warehouse SQL"
                badge="Bespoke #3"
                subtitle="Offline Training"
                lines={["re-written logic", "diverges from live"]}
                role="risk"
                theme={theme}
                active={beat === 2}
              />

              {/* Tangled crossing buses */}
              <ParticleBus
                d="M 200 80 C 260 80, 250 186, 308 186"
                role="decision"
                theme={theme}
                active={true}
                particleCount={2}
                durationSec={2.2}
              />
              <ParticleBus
                d="M 200 192 C 254 192, 254 84, 308 84"
                role="risk"
                theme={theme}
                active={true}
                particleCount={2}
                durationSec={2.5}
              />
              <ParticleBus
                d="M 200 304 C 260 304, 250 292, 308 292"
                role="risk"
                theme={theme}
                active={beat === 2}
                dimmed={beat === 1}
                particleCount={2}
                durationSec={2.4}
              />

              <BlueprintBox
                x={308}
                y={34}
                w={236}
                h={92}
                title="Ad-Hoc Online Cache"
                badge="No Lifecycle"
                subtitle="Manual Key Schemas"
                lines={["stale keys, no versioning", "no freshness alerts"]}
                role="risk"
                theme={theme}
                active={beat === 2}
              />
              <BlueprintBox
                x={308}
                y={146}
                w={236}
                h={92}
                title="Service Glue Code"
                badge="No Unified SDK"
                subtitle="Per-Team Rewrites"
                lines={["weeks of tickets per feature", "poor developer UX"]}
                role="decision"
                theme={theme}
                active={beat === 1 || beat === 2}
              />
              <BlueprintBox
                x={308}
                y={258}
                w={236}
                h={92}
                title="One-Off Backfill Scripts"
                badge="Drift Risk"
                subtitle="Broken Replay"
                lines={["leaks late events into evals", "no decision snapshots"]}
                role="risk"
                theme={theme}
                active={beat === 2}
                dimmed={beat === 1}
              />

              {/* Right: Pain symptoms */}
              <ParticleBus
                d="M 544 80 C 590 80, 590 154, 624 154"
                role="risk"
                theme={theme}
                active={beat === 2}
                dimmed={beat === 1}
                particleCount={1}
                durationSec={2.0}
              />
              <ParticleBus
                d="M 544 192 L 624 192"
                role="decision"
                theme={theme}
                active={true}
                particleCount={2}
                durationSec={1.9}
              />
              <ParticleBus
                d="M 544 304 C 590 304, 590 232, 624 232"
                role="risk"
                theme={theme}
                active={beat === 2}
                dimmed={beat === 1}
                particleCount={1}
                durationSec={2.0}
              />

              <BlueprintBox
                x={624}
                y={74}
                w={272}
                h={236}
                title="Operational Reality"
                badge={beat === 1 ? "Month 3" : "Month 12"}
                subtitle="Disparate Tools, Not a Platform"
                lines={
                  beat === 1
                    ? [
                        "• stream vs. static handled separately",
                        "• offline & online code already drifting",
                        "• every new source adds custom glue",
                        "• data scientists blocked on infra team",
                      ]
                    : [
                        "• zero unifying SDK across teams",
                        "• no feature lifecycle or deprecation",
                        "• blind to staleness & null spikes",
                        "• train/serve skew caught weeks late",
                        "• cannot audit what an agent saw",
                      ]
                }
                role="risk"
                theme={theme}
                active={true}
              />
            </g>
          )}

          {/* Beat 3: Collapsed clean Thyme platform */}
          {beat === 3 && (
            <motion.g initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
              <BlueprintBox
                x={28}
                y={96}
                w={206}
                h={186}
                title="All Your Sources"
                badge="Unified Ingest"
                subtitle="Streams + Static Data"
                lines={[
                  "event streams",
                  "relational tables",
                  "warehouse snapshots",
                  "typed schemas & watermarks",
                ]}
                role="stream"
                theme={theme}
                active={true}
              />

              <ParticleBus
                d="M 234 189 L 306 189"
                role="stream"
                theme={theme}
                active={true}
                particleCount={2}
                durationSec={1.5}
              />

              <BlueprintBox
                x={306}
                y={72}
                w={290}
                h={234}
                title="Thyme Platform"
                badge="One Python SDK"
                subtitle="One Contract End-to-End"
                lines={[
                  "• unified stream & static definitions",
                  "• versioned lifecycle & safe rollouts",
                  "• identical online & offline parity",
                  "• built-in freshness & drift telemetry",
                  "• synchronous decision records",
                  "• replay & live calibration UI",
                ]}
                role="memory"
                theme={theme}
                active={true}
              />

              <ParticleBus
                d="M 596 189 L 664 189"
                role="policy"
                theme={theme}
                active={true}
                particleCount={2}
                durationSec={1.5}
              />

              <BlueprintBox
                x={664}
                y={96}
                w={228}
                h={186}
                title="Every Consumer"
                badge="Day 1 -> Scale"
                subtitle="ML, Agents & Decisions"
                lines={[
                  "classical ML scorers",
                  "LLM agents",
                  "System One (Jev)",
                  "audit & compliance views",
                ]}
                role="policy"
                theme={theme}
                active={true}
              />
            </motion.g>
          )}

          {/* Bottom status readout */}
          <MetricPill
            x={24}
            y={366}
            w={274}
            label="Unifying SDK"
            value={beat === 3 ? "Yes (Python)" : beat === 0 ? "1 Script" : "None (Split)"}
            role={beat === 3 ? "stream" : beat === 0 ? "neutral" : "risk"}
            theme={theme}
          />
          <MetricPill
            x={322}
            y={366}
            w={274}
            label="Feature Lifecycle"
            value={beat === 3 ? "Versioned" : "Ad-Hoc"}
            role={beat === 3 ? "memory" : "risk"}
            theme={theme}
          />
          <MetricPill
            x={620}
            y={366}
            w={276}
            label="Observability & Parity"
            value={beat === 3 ? "Built In" : "Manual / Blind"}
            role={beat === 3 ? "policy" : "risk"}
            theme={theme}
          />

          <text
            x={460}
            y={20}
            textAnchor="middle"
            fill={palette.inkDim}
            fontSize={10}
            letterSpacing="0.12em"
            style={{ fontFamily: explainerTokens.type.mono }}
          >
            {beat === 0
              ? "PHASE 1 · PROTOTYPE"
              : beat === 1
                ? "PHASE 2 · BESPOKE EXPANSION"
                : beat === 2
                  ? "PHASE 3 · MAINTENANCE CLIFF"
                  : "PHASE 4 · UNIFIED PLATFORM CONTRACT"}
          </text>
        </g>
      )}
    </BlueprintFrame>
  );
}
