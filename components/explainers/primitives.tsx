"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Pause, Play, RotateCcw, Sun, Moon, ChevronLeft, ChevronRight } from "lucide-react";
import rawTokens from "@/brand/explainer-tokens.json";

export type ExplainerTheme = "light" | "dark";
export type SemanticRole = "stream" | "decision" | "memory" | "policy" | "risk" | "neutral";

export const explainerTokens = rawTokens;

export function getPalette(theme: ExplainerTheme) {
  return theme === "dark" ? rawTokens.dark : rawTokens.light;
}

export function roleColors(theme: ExplainerTheme, role: SemanticRole) {
  const p = getPalette(theme);
  switch (role) {
    case "stream":
      return { stroke: p.stream, fill: p.streamSoft, text: p.stream };
    case "decision":
      return { stroke: p.decision, fill: p.decisionSoft, text: p.decision };
    case "memory":
      return { stroke: p.memory, fill: p.memorySoft, text: p.memory };
    case "policy":
      return { stroke: p.policy, fill: p.policySoft, text: p.policy };
    case "risk":
      return { stroke: p.risk, fill: p.riskSoft, text: p.risk };
    default:
      return { stroke: p.inkDim, fill: p.bgRaised, text: p.ink };
  }
}

export interface BeatSpec {
  id: string;
  label: string;
  caption: string;
}

interface BlueprintFrameProps {
  title: string;
  sheet: string;
  beats: BeatSpec[];
  initialTheme?: ExplainerTheme;
  /** Pin a specific beat externally (used by the headless MP4/GIF/PNG capture CLI). */
  controlledBeat?: number;
  autoPlay?: boolean;
  viewBox?: string;
  children: (ctx: {
    beat: number;
    theme: ExplainerTheme;
    palette: ReturnType<typeof getPalette>;
    playing: boolean;
  }) => React.ReactNode;
  footer?: React.ReactNode;
}

export function BlueprintFrame({
  title,
  sheet,
  beats,
  initialTheme = "light",
  controlledBeat,
  autoPlay = true,
  viewBox = "0 0 920 420",
  children,
  footer,
}: BlueprintFrameProps) {
  const [internalBeat, setInternalBeat] = useState(0);
  const [playing, setPlaying] = useState(autoPlay && controlledBeat === undefined);
  const [theme, setTheme] = useState<ExplainerTheme>(initialTheme);

  const beat = controlledBeat !== undefined ? Math.max(0, Math.min(beats.length - 1, controlledBeat)) : internalBeat;
  const palette = getPalette(theme);

  useEffect(() => {
    if (!playing || controlledBeat !== undefined || beats.length <= 1) return;
    const id = window.setInterval(() => {
      setInternalBeat((prev) => (prev + 1) % beats.length);
    }, rawTokens.motion.beatAutoAdvanceMs);
    return () => window.clearInterval(id);
  }, [playing, controlledBeat, beats.length]);

  const currentBeat = beats[beat] ?? beats[0];
  const gridPatternId = `bp-grid-${sheet.replace(/[^a-zA-Z0-9]/g, "")}-${theme}`;

  return (
    <figure
      className="my-8 rounded-2xl overflow-hidden border transition-colors"
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.rule,
        color: palette.ink,
      }}
      data-explainer-sheet={sheet}
      data-explainer-beat={beat}
      data-explainer-theme={theme}
    >
      {/* Header bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b"
        style={{ borderColor: palette.rule, backgroundColor: palette.bgSunken }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: palette.leaf }}
          />
          <span
            className="text-sm font-semibold tracking-tight truncate"
            style={{ fontFamily: rawTokens.type.body }}
          >
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="text-[11px] uppercase tracking-[0.12em] px-2 py-0.5 rounded border"
            style={{
              fontFamily: rawTokens.type.mono,
              color: palette.inkDim,
              borderColor: palette.rule,
              backgroundColor: palette.bgRaised,
            }}
          >
            {sheet}
          </span>

          {controlledBeat === undefined && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous step"
                onClick={() => {
                  setPlaying(false);
                  setInternalBeat((b) => (b - 1 + beats.length) % beats.length);
                }}
                className="p-1.5 rounded-md border transition-opacity hover:opacity-80"
                style={{ borderColor: palette.rule, backgroundColor: palette.bgRaised }}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                aria-label={playing ? "Pause animation" : "Play animation"}
                onClick={() => setPlaying((p) => !p)}
                className="p-1.5 rounded-md border transition-opacity hover:opacity-80"
                style={{ borderColor: palette.rule, backgroundColor: palette.bgRaised }}
              >
                {playing ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button
                type="button"
                aria-label="Next step"
                onClick={() => {
                  setPlaying(false);
                  setInternalBeat((b) => (b + 1) % beats.length);
                }}
                className="p-1.5 rounded-md border transition-opacity hover:opacity-80"
                style={{ borderColor: palette.rule, backgroundColor: palette.bgRaised }}
              >
                <ChevronRight size={14} />
              </button>
              <button
                type="button"
                aria-label="Restart animation"
                onClick={() => {
                  setInternalBeat(0);
                  setPlaying(true);
                }}
                className="p-1.5 rounded-md border transition-opacity hover:opacity-80"
                style={{ borderColor: palette.rule, backgroundColor: palette.bgRaised }}
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                aria-label="Toggle blueprint theme"
                onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
                className="p-1.5 rounded-md border transition-opacity hover:opacity-80 ml-1"
                style={{ borderColor: palette.rule, backgroundColor: palette.bgRaised }}
              >
                {theme === "light" ? <Moon size={14} /> : <Sun size={14} />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Living Blueprint SVG Canvas */}
      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={viewBox}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`${title} — ${currentBeat.label}`}
        >
          <defs>
            <pattern id={`${gridPatternId}-minor`} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke={palette.gridMinor} strokeWidth="1" />
            </pattern>
            <pattern id={gridPatternId} width="100" height="100" patternUnits="userSpaceOnUse">
              <rect width="100" height="100" fill={`url(#${gridPatternId}-minor)`} />
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke={palette.gridMajor} strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="100%" height="100%" fill={palette.bg} />
          <rect x="0" y="0" width="100%" height="100%" fill={`url(#${gridPatternId})`} />

          {children({ beat, theme, palette, playing })}
        </svg>
      </div>

      {/* Beat selector + editorial caption */}
      <figcaption
        className="px-5 py-4 border-t flex flex-col gap-3"
        style={{ borderColor: palette.rule, backgroundColor: palette.bgRaised }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {beats.map((b, idx) => {
            const active = idx === beat;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setInternalBeat(idx);
                }}
                className="px-2.5 py-1 rounded-full text-xs font-medium border transition-colors"
                style={{
                  fontFamily: rawTokens.type.mono,
                  backgroundColor: active ? palette.ink : palette.bg,
                  color: active ? palette.bg : palette.inkDim,
                  borderColor: active ? palette.ink : palette.rule,
                }}
              >
                {idx + 1}. {b.label}
              </button>
            );
          })}
        </div>
        <p className="text-sm leading-relaxed m-0" style={{ color: palette.ink, fontFamily: rawTokens.type.body }}>
          {currentBeat.caption}
        </p>
        {footer}
      </figcaption>
    </figure>
  );
}

interface BlueprintBoxProps {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  subtitle?: string;
  badge?: string;
  role: SemanticRole;
  theme: ExplainerTheme;
  active?: boolean;
  dimmed?: boolean;
  lines?: string[];
}

export function BlueprintBox({
  x,
  y,
  w,
  h,
  title,
  subtitle,
  badge,
  role,
  theme,
  active = false,
  dimmed = false,
  lines = [],
}: BlueprintBoxProps) {
  const palette = getPalette(theme);
  const rc = roleColors(theme, role);

  return (
    <motion.g
      animate={{
        opacity: dimmed ? rawTokens.motion.dimOpacity : 1,
        scale: active ? 1.015 : 1,
      }}
      transition={{ duration: 0.35 }}
      style={{ transformOrigin: `${x + w / 2}px ${y + h / 2}px` }}
    >
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={12}
        fill={palette.bgRaised}
        stroke={active ? rc.stroke : palette.rule}
        strokeWidth={active ? 2.2 : 1.2}
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={28}
        rx={12}
        fill={rc.fill}
      />
      <rect
        x={x}
        y={y + 18}
        width={w}
        height={10}
        fill={rc.fill}
      />
      <text
        x={x + 12}
        y={y + 18}
        fill={rc.text}
        fontSize={11}
        fontWeight={600}
        letterSpacing="0.06em"
        style={{ fontFamily: rawTokens.type.mono }}
      >
        {title.toUpperCase()}
      </text>
      {badge && (
        <text
          x={x + w - 12}
          y={y + 18}
          textAnchor="end"
          fill={palette.inkDim}
          fontSize={10}
          style={{ fontFamily: rawTokens.type.mono }}
        >
          {badge}
        </text>
      )}
      {subtitle && (
        <text
          x={x + 12}
          y={y + 48}
          fill={palette.ink}
          fontSize={13}
          fontWeight={600}
          style={{ fontFamily: rawTokens.type.body }}
        >
          {subtitle}
        </text>
      )}
      {lines.map((line, i) => (
        <text
          key={`${line}-${i}`}
          x={x + 12}
          y={y + (subtitle ? 68 : 48) + i * 18}
          fill={palette.inkDim}
          fontSize={11.5}
          style={{ fontFamily: rawTokens.type.mono }}
        >
          {line}
        </text>
      ))}
    </motion.g>
  );
}

interface ParticleBusProps {
  d: string;
  role: SemanticRole;
  theme: ExplainerTheme;
  active?: boolean;
  dimmed?: boolean;
  label?: string;
  labelX?: number;
  labelY?: number;
  particleCount?: number;
  durationSec?: number;
}

export function ParticleBus({
  d,
  role,
  theme,
  active = true,
  dimmed = false,
  label,
  labelX,
  labelY,
  particleCount = 2,
  durationSec = 2.2,
}: ParticleBusProps) {
  const palette = getPalette(theme);
  const rc = roleColors(theme, role);

  return (
    <g opacity={dimmed ? rawTokens.motion.dimOpacity : 1}>
      <path d={d} fill="none" stroke={palette.rule} strokeWidth={2.5} strokeLinecap="round" />
      <motion.path
        d={d}
        fill="none"
        stroke={rc.stroke}
        strokeWidth={active ? 2.5 : 1.5}
        strokeLinecap="round"
        initial={{ pathLength: 0.2 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: rawTokens.motion.drawSeconds, ease: "easeOut" }}
      />
      {active &&
        Array.from({ length: particleCount }).map((_, idx) => (
          <circle key={idx} r={4.2} fill={rc.stroke}>
            <animateMotion
              dur={`${durationSec}s`}
              begin={`${(idx * durationSec) / particleCount}s`}
              repeatCount="indefinite"
              path={d}
            />
          </circle>
        ))}
      {label && labelX !== undefined && labelY !== undefined && (
        <text
          x={labelX}
          y={labelY}
          textAnchor="middle"
          fill={palette.inkDim}
          fontSize={10.5}
          style={{ fontFamily: rawTokens.type.mono }}
        >
          {label}
        </text>
      )}
    </g>
  );
}

interface MetricPillProps {
  x: number;
  y: number;
  w?: number;
  label: string;
  value: string;
  role: SemanticRole;
  theme: ExplainerTheme;
}

export function MetricPill({ x, y, w = 136, label, value, role, theme }: MetricPillProps) {
  const palette = getPalette(theme);
  const rc = roleColors(theme, role);
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={48}
        rx={9}
        fill={palette.bgRaised}
        stroke={rc.stroke}
        strokeWidth={1.3}
      />
      <text
        x={x + 10}
        y={y + 17}
        fill={palette.inkDim}
        fontSize={9.5}
        letterSpacing="0.08em"
        style={{ fontFamily: rawTokens.type.mono }}
      >
        {label.toUpperCase()}
      </text>
      <text
        x={x + 10}
        y={y + 37}
        fill={rc.text}
        fontSize={16}
        fontWeight={700}
        style={{ fontFamily: rawTokens.type.mono }}
      >
        {value}
      </text>
    </g>
  );
}
