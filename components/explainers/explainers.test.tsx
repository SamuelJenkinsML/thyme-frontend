import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  CategoryComparisonExplainer,
  ContextRotExplainer,
  DecisionMemoryLoopExplainer,
  DecisionRecordAnatomyExplainer,
  DeploymentBoundaryExplainer,
  DiyGlueExplosionExplainer,
  KnowledgeTimeExplainer,
  OneLayerThreeConsumersExplainer,
  StateVsStatelessExplainer,
  ThreeContextSourcesExplainer,
} from "./index";
import { SparkovBenchmarkChart, SparkovStateExplainer } from "./sparkov-explainers";

describe("Thyme Botanical Blueprint explainers", () => {
  it("renders StateVsStatelessExplainer and steps through beats & theme toggle", () => {
    render(<StateVsStatelessExplainer />);
    expect(screen.getByText(/Context Architecture/i)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /3\. Arm B: Thyme state/i }));
    expect(screen.getByText(/compact, point-in-time windowed aggregates/i)).toBeTruthy();

    const toggle = screen.getByRole("button", { name: /Toggle blueprint theme/i });
    fireEvent.click(toggle);
    const figure = toggle.closest("figure");
    expect(figure?.getAttribute("data-explainer-theme")).toBe("dark");
  });

  it("renders KnowledgeTimeExplainer and DecisionMemoryLoopExplainer cleanly", () => {
    render(
      <div>
        <KnowledgeTimeExplainer controlledBeat={3} />
        <DecisionMemoryLoopExplainer controlledBeat={2} />
      </div>,
    );
    expect(screen.getByText(/Bitemporal Replay/i)).toBeTruthy();
    expect(screen.getByText(/Closed-Loop Production Decisions/i)).toBeTruthy();
  });

  it("binds SparkovBenchmarkChart and SparkovStateExplainer to real benchmark JSON", () => {
    render(
      <div>
        <SparkovStateExplainer controlledBeat={2} />
        <SparkovBenchmarkChart />
      </div>,
    );
    expect(screen.getByText(/Measured Arm A \/ B \/ C Matrix/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /jev-1\.14\.0/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /vllm-sr\/d3-flash/i })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /calibration/i }));
    expect(screen.getByText(/Brier Score/i)).toBeTruthy();
  });

  it("renders all Intro to Thyme explainers and supports interactive beat transitions", () => {
    render(
      <div>
        <OneLayerThreeConsumersExplainer />
        <DeploymentBoundaryExplainer />
        <ThreeContextSourcesExplainer controlledBeat={3} />
        <DiyGlueExplosionExplainer />
        <CategoryComparisonExplainer controlledBeat={3} />
        <ContextRotExplainer controlledBeat={2} />
        <DecisionRecordAnatomyExplainer controlledBeat={3} />
      </div>,
    );

    expect(screen.getByText(/One Context Layer for Classical ML/i)).toBeTruthy();
    expect(screen.getByText(/Data & Deployment Boundary/i)).toBeTruthy();
    expect(screen.getByText(/Three Kinds of Context/i)).toBeTruthy();
    expect(screen.getByText(/Day 1 vs\. Day 100/i)).toBeTruthy();
    expect(screen.getByText(/Category Trade-Off Matrix/i)).toBeTruthy();
    expect(screen.getByText(/Signal Density vs\. Context Rot/i)).toBeTruthy();
    expect(screen.getByText(/Anatomy of a Defensible Decision Record/i)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /3\. Enterprise VPC \(BYOC\)/i }));
    expect(screen.getByText(/SOVEREIGN DATA PLANE/i)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /4\. Collapsed into Thyme/i }));
    expect(screen.getByText(/PHASE 4 · UNIFIED PLATFORM CONTRACT/i)).toBeTruthy();
  });

  it("enforces black-box IP and category-only competitor boundaries across blog posts and explainers", () => {
    const root = process.cwd();
    const blogFiles = fs
      .readdirSync(path.join(root, "content", "blog"))
      .filter((f) => f.endsWith(".mdx"))
      .map((f) => path.join(root, "content", "blog", f));
    const explainerFiles = fs
      .readdirSync(path.join(root, "components", "explainers"))
      .filter((f) => f.endsWith(".tsx") && !f.endsWith(".test.tsx"))
      .map((f) => path.join(root, "components", "explainers", f));

    // Keep engine internals, named competitors, employer terms, and ticket IDs out of public marketing content.
    const forbidden = [
      /\bRocksDB\b/i,
      /\bTansu\b/i,
      /\bIceberg\b/i,
      /\bRedpanda\b/i,
      /\bKafka\b/i,
      /\bdefinition-service\b/i,
      /\boffline-sink\b/i,
      /\bquery-server\b/i,
      /\bTecton\b/i,
      /\bFennel\b/i,
      /\bChalk\b/i,
      /\bFeast\b/i,
      /\bChronon\b/i,
      /\bHopsworks\b/i,
      /\bDatabricks\b/i,
      /\bTripadvisor\b/i,
      /\bViator\b/i,
      /\bRay Summit\b/i,
      /\bTH-\d+\b/,
    ];

    for (const file of [...blogFiles, ...explainerFiles]) {
      const text = fs.readFileSync(file, "utf8");
      for (const pattern of forbidden) {
        expect(text, `${path.basename(file)} matched forbidden pattern ${pattern}`).not.toMatch(pattern);
      }
    }
  });
});
