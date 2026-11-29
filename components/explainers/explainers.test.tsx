import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  DecisionMemoryLoopExplainer,
  KnowledgeTimeExplainer,
  StateVsStatelessExplainer,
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
});
