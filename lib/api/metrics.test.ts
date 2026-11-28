import { describe, expect, it } from "vitest";
import { aggregateMetricsByName, parsePrometheusText } from "@/lib/api/metrics";

describe("Prometheus exposition parser", () => {
  it("parses counters, gauges, and labeled series while skipping comments and buckets", () => {
    const sample = `
# HELP thyme_decision_total Decisions served
# TYPE thyme_decision_total counter
thyme_decision_total{featureset="CardCheckout",status="ok"} 42
thyme_decision_total{featureset="CardCheckout",status="fallback"} 3
thyme_decision_calibration_ece{featureset="CardCheckout",question="risk.takeover"} 0.045
thyme_query_duration_seconds_bucket{le="0.01"} 99
thyme_query_requests_total 150
`;
    const parsed = parsePrometheusText(sample);
    expect(parsed).toHaveLength(5);
    expect(parsed[0]).toEqual({
      name: "thyme_decision_total",
      labels: { featureset: "CardCheckout", status: "ok" },
      value: 42,
    });

    const totals = aggregateMetricsByName(parsed);
    expect(totals.thyme_decision_total).toBe(45);
    expect(totals.thyme_decision_calibration_ece).toBeCloseTo(0.045);
    expect(totals.thyme_query_requests_total).toBe(150);
    expect(totals.thyme_query_duration_seconds_bucket).toBeUndefined();
  });
});
