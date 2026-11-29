"use client";

import React from "react";
import { motion } from "motion/react";
import {
  BlueprintFrame,
  ExplainerTheme,
  explainerTokens,
  roleColors,
} from "./primitives";

type Rating = "yes" | "partial" | "no";

interface CategoryRow {
  id: string;
  label: string;
  subtitle: string;
  ratings: [Rating, Rating, Rating, Rating, Rating];
  highlight?: boolean;
}

const COLUMNS = [
  "Unified SDK\n(Stream + Static)",
  "Online / Offline\nParity",
  "Vendor\nIndependence",
  "Lifecycle &\nObservability",
  "Decision Record\n& Calibration",
];

const ROWS: CategoryRow[] = [
  {
    id: "diy",
    label: "DIY Glue Stack",
    subtitle: "DB + cache + custom workers",
    ratings: ["no", "no", "yes", "no", "no"],
  },
  {
    id: "passive",
    label: "Passive Feature Store",
    subtitle: "Storage API, bring your own compute",
    ratings: ["partial", "no", "yes", "partial", "no"],
  },
  {
    id: "lakehouse",
    label: "Lakehouse-Locked Platform",
    subtitle: "Tied to one warehouse vendor",
    ratings: ["yes", "yes", "no", "yes", "no"],
  },
  {
    id: "resolver",
    label: "On-Demand Resolver Engine",
    subtitle: "Request-time API/DB fetches",
    ratings: ["partial", "partial", "partial", "partial", "no"],
  },
  {
    id: "thyme",
    label: "Thyme",
    subtitle: "Streaming context + decision layer",
    ratings: ["yes", "yes", "yes", "yes", "yes"],
    highlight: true,
  },
];

const BEATS = [
  {
    id: "overview",
    label: "1. Five architectural categories",
    caption:
      "Every team evaluating feature and context infrastructure ends up choosing between five distinct categories. Each optimizes for a different trade-off.",
  },
  {
    id: "diy-passive",
    label: "2. DIY & Passive Stores",
    caption:
      "DIY stacks and passive feature stores avoid vendor lock-in, but leave streaming compute, offline/online parity, and lifecycle management entirely on your engineering team.",
  },
  {
    id: "lakehouse-resolver",
    label: "3. Lakehouse & On-Demand Engines",
    caption:
      "Lakehouse platforms solve parity inside one cloud ecosystem at the cost of lock-in. On-demand resolvers fetch fresh data at request time, but neither gives you a decision record or calibration loop.",
  },
  {
    id: "thyme",
    label: "4. Where Thyme sits",
    caption:
      "Thyme combines a unified Python SDK for streaming and static data, vendor-independent deployment, built-in lifecycle observability, and native decision records with replay and calibration.",
  },
];

function badgeFor(rating: Rating, theme: ExplainerTheme) {
  if (rating === "yes") {
    const c = roleColors(theme, "stream");
    return { label: "NATIVE", stroke: c.stroke, fill: c.fill, text: c.text };
  }
  if (rating === "partial") {
    const c = roleColors(theme, "decision");
    return { label: "PARTIAL", stroke: c.stroke, fill: c.fill, text: c.text };
  }
  const c = roleColors(theme, "risk");
  return { label: "DIY / NO", stroke: c.stroke, fill: c.fill, text: c.text };
}

export function CategoryComparisonExplainer({
  initialTheme = "light",
  controlledBeat,
}: {
  initialTheme?: ExplainerTheme;
  controlledBeat?: number;
}) {
  return (
    <BlueprintFrame
      title="Category Trade-Off Matrix: Context & Decision Infrastructure"
      sheet="THYME · BUY VS BUILD · SHEET 2/2"
      beats={BEATS}
      initialTheme={initialTheme}
      controlledBeat={controlledBeat}
      viewBox="0 0 920 420"
    >
      {({ beat, theme, palette }) => {
        const colStartX = 278;
        const colW = 124;

        return (
          <g>
            {/* Column Headers */}
            <text
              x={36}
              y={48}
              fill={palette.inkDim}
              fontSize={10.5}
              fontWeight={700}
              letterSpacing="0.12em"
              style={{ fontFamily: explainerTokens.type.mono }}
            >
              CATEGORY
            </text>

            {COLUMNS.map((col, idx) => {
              const cx = colStartX + idx * colW + colW / 2;
              const lines = col.split("\n");
              return (
                <g key={col}>
                  <text
                    x={cx}
                    y={38}
                    textAnchor="middle"
                    fill={palette.ink}
                    fontSize={10.5}
                    fontWeight={600}
                    style={{ fontFamily: explainerTokens.type.mono }}
                  >
                    {lines[0]}
                  </text>
                  <text
                    x={cx}
                    y={52}
                    textAnchor="middle"
                    fill={palette.inkDim}
                    fontSize={10}
                    style={{ fontFamily: explainerTokens.type.mono }}
                  >
                    {lines[1]}
                  </text>
                </g>
              );
            })}

            <line x1={24} y1={66} x2={896} y2={66} stroke={palette.rule} strokeWidth={1.4} />

            {/* Rows */}
            {ROWS.map((row, rowIdx) => {
              const y = 78 + rowIdx * 64;
              const isHighlighted =
                beat === 0 ||
                (beat === 1 && (row.id === "diy" || row.id === "passive")) ||
                (beat === 2 && (row.id === "lakehouse" || row.id === "resolver")) ||
                (beat === 3 && row.id === "thyme");

              const rc = roleColors(theme, "stream");

              return (
                <motion.g
                  key={row.id}
                  animate={{ opacity: isHighlighted ? 1 : 0.3 }}
                  transition={{ duration: 0.3 }}
                >
                  <rect
                    x={24}
                    y={y}
                    width={872}
                    height={54}
                    rx={10}
                    fill={row.highlight ? rc.fill : palette.bgRaised}
                    stroke={row.highlight && isHighlighted ? rc.stroke : palette.rule}
                    strokeWidth={row.highlight ? 1.8 : 1.1}
                  />

                  <text
                    x={38}
                    y={y + 23}
                    fill={row.highlight ? rc.text : palette.ink}
                    fontSize={13}
                    fontWeight={700}
                    style={{ fontFamily: explainerTokens.type.body }}
                  >
                    {row.label}
                  </text>
                  <text
                    x={38}
                    y={y + 41}
                    fill={palette.inkDim}
                    fontSize={10.5}
                    style={{ fontFamily: explainerTokens.type.mono }}
                  >
                    {row.subtitle}
                  </text>

                  {row.ratings.map((rating, colIdx) => {
                    const bx = colStartX + colIdx * colW + 14;
                    const bw = colW - 28;
                    const badge = badgeFor(rating, theme);
                    return (
                      <g key={`${row.id}-${colIdx}`}>
                        <rect
                          x={bx}
                          y={y + 13}
                          width={bw}
                          height={28}
                          rx={7}
                          fill={badge.fill}
                          stroke={badge.stroke}
                          strokeWidth={1.1}
                        />
                        <text
                          x={bx + bw / 2}
                          y={y + 31}
                          textAnchor="middle"
                          fill={badge.text}
                          fontSize={10}
                          fontWeight={700}
                          letterSpacing="0.06em"
                          style={{ fontFamily: explainerTokens.type.mono }}
                        >
                          {badge.label}
                        </text>
                      </g>
                    );
                  })}
                </motion.g>
              );
            })}
          </g>
        );
      }}
    </BlueprintFrame>
  );
}
