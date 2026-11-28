import { afterEach, describe, expect, it, vi } from "vitest";
import {
  extractQuestionKeys,
  fetchDecision,
  fetchDecisionCalibration,
  fetchDecisionOutcomes,
  fetchDecisions,
  parseDecisionJudgments,
  parseDecisionState,
  runDecisionBacktest,
} from "@/lib/api/decisions";
import type { DecisionRecord } from "@/lib/types";

const SAMPLE_RECORD: DecisionRecord = {
  decision_id: "0193c987-12ab-7f00-8000-000000000001",
  featureset: "CardCheckout",
  entity_id: "card_4417",
  decided_at: "2026-11-28T10:00:00Z",
  replica_id: "qs-0",
  state: JSON.stringify({
    amount: { value: 950, description: "Payment amount" },
    txn_count_5m: { value: 4, description: "Transactions in last 5 minutes" },
  }),
  state_hash: "abc123",
  renderer_version: 1,
  feature_versions: "{}",
  questions_hash: "qh1",
  model_alias: "jev:jev-1.14.0",
  model_version: "jev-1.14.0",
  judgments: JSON.stringify({
    risk: {
      type: "choice",
      choice: "takeover",
      probabilities: { ordinary: 0.1, unusual: 0.15, takeover: 0.75 },
    },
    card_testing: { type: "noul", noul: 0.42 },
  }),
  policy_version: 1,
  rule_fired: "1:step_up",
  action: "step_up",
  status: "ok",
  latency_ms: 42,
  cost_usd: 0.00012,
};

describe("decisions API helpers", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches decisions list through proxy with filters", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ decisions: [SAMPLE_RECORD] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", mockFetch);

    const res = await fetchDecisions({
      featureset: "CardCheckout",
      entity_id: "card_4417",
      limit: 50,
    });

    expect(res.decisions).toHaveLength(1);
    const [calledUrl] = mockFetch.mock.calls[0];
    expect(String(calledUrl)).toContain(
      "/api/proxy/decisions?featureset=CardCheckout&entity_id=card_4417&limit=50",
    );
  });

  it("fetches single decision, outcomes, calibration, and backtest", async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(SAMPLE_RECORD), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ decision_id: SAMPLE_RECORD.decision_id, outcomes: [] }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            featureset: "CardCheckout",
            question: "risk.takeover",
            positive_outcome: "chargeback",
            attached_count: 10,
            unattached_count: 0,
            overall: { count: 10, positives: 6, brier_score: 0.12, ece: 0.04, bins: [] },
            by_model: {},
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            featureset: "CardCheckout",
            mode: "policy",
            policy_version: 2,
            samples: 1,
            total: 1,
            changed: 1,
            rows: [],
          }),
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", mockFetch);

    const rec = await fetchDecision(SAMPLE_RECORD.decision_id);
    expect(rec.action).toBe("step_up");

    const outs = await fetchDecisionOutcomes(SAMPLE_RECORD.decision_id, 30);
    expect(outs.outcomes).toEqual([]);

    const cal = await fetchDecisionCalibration({
      featureset: "CardCheckout",
      question: "risk.takeover",
      positive_outcome: "chargeback",
    });
    expect(cal.overall.brier_score).toBe(0.12);

    const bt = await runDecisionBacktest({
      featureset: "CardCheckout",
      mode: "policy",
    });
    expect(bt.changed).toBe(1);
    expect(mockFetch.mock.calls[3][1]?.method).toBe("POST");
  });

  it("parses canonical state, judgments, and question probability keys", () => {
    const fields = parseDecisionState(SAMPLE_RECORD.state);
    expect(fields).toEqual([
      { name: "amount", value: 950, description: "Payment amount" },
      {
        name: "txn_count_5m",
        value: 4,
        description: "Transactions in last 5 minutes",
      },
    ]);

    const judgments = parseDecisionJudgments(SAMPLE_RECORD.judgments);
    expect(judgments).toHaveLength(2);
    expect(judgments[0].type).toBe("choice");
    expect(judgments[0].probabilities?.takeover).toBe(0.75);
    expect(judgments[1].type).toBe("noul");
    expect(judgments[1].noul).toBe(0.42);

    expect(extractQuestionKeys([SAMPLE_RECORD])).toEqual([
      "card_testing",
      "risk.ordinary",
      "risk.takeover",
      "risk.unusual",
    ]);
  });
});
