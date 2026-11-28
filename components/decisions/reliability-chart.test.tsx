import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ReliabilityChart } from "@/components/decisions/reliability-chart";
import type { CalibrationReport } from "@/lib/types";

const REPORT: CalibrationReport = {
  featureset: "CardCheckout",
  question: "risk.takeover",
  positive_outcome: "chargeback",
  attached_count: 100,
  unattached_count: 2,
  overall: {
    count: 100,
    positives: 40,
    brier_score: 0.1425,
    ece: 0.062,
    bins: [
      {
        bin_index: 0,
        lower: 0.0,
        upper: 0.5,
        count: 50,
        positives: 8,
        mean_predicted: 0.2,
        empirical_rate: 0.16,
      },
      {
        bin_index: 1,
        lower: 0.5,
        upper: 1.0,
        count: 50,
        positives: 32,
        mean_predicted: 0.72,
        empirical_rate: 0.64,
      },
    ],
  },
  by_model: {
    "jev-1.14.0": {
      count: 60,
      positives: 30,
      brier_score: 0.11,
      ece: 0.135,
      bins: [
        {
          bin_index: 0,
          lower: 0.0,
          upper: 1.0,
          count: 60,
          positives: 30,
          mean_predicted: 0.65,
          empirical_rate: 0.5,
        },
      ],
    },
  },
};

describe("ReliabilityChart", () => {
  it("renders Brier score, ECE, reliability SVG, and switches model slices", () => {
    render(<ReliabilityChart report={REPORT} />);

    expect(screen.getByText("0.1425")).toBeInTheDocument();
    expect(screen.getByText("0.0620")).toBeInTheDocument();
    expect(screen.getByText("Calibration within target")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Reliability curve for risk\.takeover/i }),
    ).toBeInTheDocument();

    const select = screen.getByLabelText("Model slice");
    fireEvent.change(select, { target: { value: "jev-1.14.0" } });

    expect(screen.getByText("0.1100")).toBeInTheDocument();
    expect(screen.getByText("0.1350")).toBeInTheDocument();
    expect(screen.getByText("ECE above 0.10")).toBeInTheDocument();
  });
});
