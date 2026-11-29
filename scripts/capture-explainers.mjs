#!/usr/bin/env node
/**
 * Headless capture CLI for Thyme Botanical Blueprint explainers.
 *
 * Captures any `/explainers/<scene>` route into crisp PNG social cards, animated GIFs,
 * or 1080p MP4 clips for X, LinkedIn, HN, and blog thumbnails.
 *
 * Usage:
 *   node scripts/capture-explainers.mjs \
 *     --base-url http://localhost:3000 \
 *     --scene state-vs-stateless \
 *     --theme dark \
 *     --beats 4 \
 *     --out-dir public/explainers
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function parseArgs(argv) {
  const opts = {
    baseUrl: "http://localhost:3000",
    scene: "state-vs-stateless",
    theme: "dark",
    beats: 4,
    secondsPerBeat: 2.5,
    outDir: "public/explainers",
    format: "png,gif,mp4",
  };
  for (let i = 0; i < argv.length; i += 1) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === "--base-url") opts.baseUrl = v;
    else if (k === "--scene") opts.scene = v;
    else if (k === "--theme") opts.theme = v;
    else if (k === "--beats") opts.beats = Number.parseInt(v, 10);
    else if (k === "--seconds-per-beat") opts.secondsPerBeat = Number.parseFloat(v);
    else if (k === "--out-dir") opts.outDir = v;
    else if (k === "--format") opts.format = v;
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const formats = new Set(opts.format.split(",").map((s) => s.trim().toLowerCase()));
  const outDir = path.resolve(opts.outDir);
  fs.mkdirSync(outDir, { recursive: true });

  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.error(
      "Playwright is required for headless capture. Run with: npx playwright install chromium",
    );
    process.exit(1);
  }

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  const framePaths = [];

  try {
    for (let beat = 0; beat < opts.beats; beat += 1) {
      const url = `${opts.baseUrl.replace(/\/$/, "")}/explainers/${opts.scene}?theme=${opts.theme}&beat=${beat}`;
      await page.goto(url, { waitUntil: "networkidle" });
      await page.waitForSelector('[data-capture-ready="true"]');
      await page.waitForTimeout(450);
      const target = page.locator('[data-capture-target="true"]');
      const framePath = path.join(outDir, `${opts.scene}-${opts.theme}-beat-${beat}.png`);
      await target.screenshot({ path: framePath });
      framePaths.push(framePath);
      console.log(`Captured ${framePath}`);
    }
  } finally {
    await browser.close();
  }

  if (formats.has("mp4") || formats.has("gif")) {
    const concatList = path.join(outDir, `${opts.scene}-${opts.theme}-concat.txt`);
    const lines = [];
    for (const fp of framePaths) {
      lines.push(`file '${fp.replace(/'/g, "'\\''")}'`);
      lines.push(`duration ${opts.secondsPerBeat}`);
    }
    // Repeat final frame so ffmpeg concat demuxer respects its full duration.
    lines.push(`file '${framePaths[framePaths.length - 1].replace(/'/g, "'\\''")}'`);
    fs.writeFileSync(concatList, `${lines.join("\n")}\n`, "utf8");

    if (formats.has("mp4")) {
      const mp4Out = path.join(outDir, `${opts.scene}-${opts.theme}.mp4`);
      execFileSync("ffmpeg", [
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        concatList,
        "-vf",
        "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p",
        "-r",
        "30",
        mp4Out,
      ]);
      console.log(`Rendered ${mp4Out}`);
    }

    if (formats.has("gif")) {
      const gifOut = path.join(outDir, `${opts.scene}-${opts.theme}.gif`);
      execFileSync("ffmpeg", [
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        concatList,
        "-vf",
        "fps=10,scale=1080:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse",
        gifOut,
      ]);
      console.log(`Rendered ${gifOut}`);
    }

    fs.rmSync(concatList, { force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
