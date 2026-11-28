import type {
  BacktestRequest,
  BacktestResponse,
  CalibrationReport,
  DecisionOutcomesForIdResponse,
  DecisionOutcomesListResponse,
  DecisionRecord,
  DecisionsListResponse,
} from "@/lib/types";
import { authHeaders } from "@/lib/api/auth";

function queryBase(): string {
  if (typeof window === "undefined") {
    return process.env.QUERY_SERVER_URL ?? "http://localhost:8081";
  }
  return "";
}

function serverHeaders(): HeadersInit {
  if (typeof window !== "undefined") return {};
  return { ...authHeaders() };
}

function buildUrl(path: string, qs?: URLSearchParams): string {
  const base = queryBase();
  const suffix = qs && qs.toString() ? `?${qs.toString()}` : "";
  return base ? `${base}/decisions${path}${suffix}` : `/api/proxy/decisions${path}${suffix}`;
}

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const text = await res.text();
    if (!text) return fallback;
    try {
      const parsed = JSON.parse(text) as { error?: string; message?: string };
      return parsed.error ?? parsed.message ?? text;
    } catch {
      return text;
    }
  } catch {
    return fallback;
  }
}

export interface ListDecisionsParams {
  featureset?: string;
  entity_id?: string;
  from?: string;
  to?: string;
  limit?: number;
}

export async function fetchDecisions(
  params?: ListDecisionsParams,
): Promise<DecisionsListResponse> {
  const qs = new URLSearchParams();
  if (params?.featureset) qs.set("featureset", params.featureset);
  if (params?.entity_id) qs.set("entity_id", params.entity_id);
  if (params?.from) qs.set("from", params.from);
  if (params?.to) qs.set("to", params.to);
  if (params?.limit) qs.set("limit", String(params.limit));

  const res = await fetch(buildUrl("", qs), {
    cache: "no-store",
    headers: { ...serverHeaders() },
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Could not load decisions."));
  }
  return res.json();
}

export async function fetchDecision(decisionId: string): Promise<DecisionRecord> {
  const res = await fetch(buildUrl(`/${encodeURIComponent(decisionId)}`), {
    cache: "no-store",
    headers: { ...serverHeaders() },
  });
  if (res.status === 404) throw new Error("Decision record not found.");
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Could not load decision record."));
  }
  return res.json();
}

export async function fetchDecisionOutcomes(
  decisionId: string,
  windowDays = 30,
): Promise<DecisionOutcomesForIdResponse> {
  const qs = new URLSearchParams({ window_days: String(windowDays) });
  const res = await fetch(
    buildUrl(`/${encodeURIComponent(decisionId)}/outcomes`, qs),
    {
      cache: "no-store",
      headers: { ...serverHeaders() },
    },
  );
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Could not load decision outcomes."));
  }
  return res.json();
}

export async function fetchOutcomes(params?: {
  featureset?: string;
  entity_id?: string;
  decision_id?: string;
  limit?: number;
}): Promise<DecisionOutcomesListResponse> {
  const qs = new URLSearchParams();
  if (params?.featureset) qs.set("featureset", params.featureset);
  if (params?.entity_id) qs.set("entity_id", params.entity_id);
  if (params?.decision_id) qs.set("decision_id", params.decision_id);
  if (params?.limit) qs.set("limit", String(params.limit));

  const res = await fetch(buildUrl("/outcomes", qs), {
    cache: "no-store",
    headers: { ...serverHeaders() },
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Could not load outcomes."));
  }
  return res.json();
}

export interface CalibrationParams {
  featureset?: string;
  question: string;
  positive_outcome: string;
  bins?: number;
  window_days?: number;
  from?: string;
  to?: string;
  limit?: number;
}

export async function fetchDecisionCalibration(
  params: CalibrationParams,
): Promise<CalibrationReport> {
  const qs = new URLSearchParams({
    question: params.question,
    positive_outcome: params.positive_outcome,
  });
  if (params.featureset) qs.set("featureset", params.featureset);
  if (params.bins) qs.set("bins", String(params.bins));
  if (params.window_days) qs.set("window_days", String(params.window_days));
  if (params.from) qs.set("from", params.from);
  if (params.to) qs.set("to", params.to);
  if (params.limit) qs.set("limit", String(params.limit));

  const res = await fetch(buildUrl("/calibration", qs), {
    cache: "no-store",
    headers: { ...serverHeaders() },
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Could not load calibration report."));
  }
  return res.json();
}

export async function runDecisionBacktest(
  payload: BacktestRequest,
): Promise<BacktestResponse> {
  const res = await fetch(buildUrl("/backtest"), {
    method: "POST",
    cache: "no-store",
    headers: {
      ...serverHeaders(),
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Backtest failed."));
  }
  return res.json();
}

export interface ParsedStateField {
  name: string;
  value: unknown;
  description?: string;
}

export function parseDecisionState(raw: string): ParsedStateField[] {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
    return Object.entries(parsed).map(([name, entry]) => {
      if (
        entry &&
        typeof entry === "object" &&
        !Array.isArray(entry) &&
        "value" in entry
      ) {
        const obj = entry as { value: unknown; description?: string };
        return { name, value: obj.value, description: obj.description };
      }
      return { name, value: entry };
    });
  } catch {
    return [];
  }
}

export interface ParsedJudgment {
  question: string;
  type: "choice" | "noul" | "score" | "unknown";
  choice?: string;
  probabilities?: Record<string, number>;
  noul?: number;
  score?: number;
  raw: unknown;
}

export function parseDecisionJudgments(raw: string): ParsedJudgment[] {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
    return Object.entries(parsed).map(([question, entry]) => {
      if (entry && typeof entry === "object" && !Array.isArray(entry)) {
        const obj = entry as Record<string, unknown>;
        if (obj.type === "choice" && obj.probabilities && typeof obj.probabilities === "object") {
          const probs: Record<string, number> = {};
          for (const [k, v] of Object.entries(obj.probabilities as Record<string, unknown>)) {
            if (typeof v === "number") probs[k] = v;
          }
          return {
            question,
            type: "choice",
            choice: typeof obj.choice === "string" ? obj.choice : undefined,
            probabilities: probs,
            raw: entry,
          };
        }
        if (typeof obj.noul === "number") {
          return { question, type: "noul", noul: obj.noul, raw: entry };
        }
        if (typeof obj.score === "number") {
          return { question, type: "score", score: obj.score, raw: entry };
        }
      }
      return { question, type: "unknown", raw: entry };
    });
  } catch {
    return [];
  }
}

export function extractQuestionKeys(records: DecisionRecord[]): string[] {
  const keys = new Set<string>();
  for (const rec of records) {
    for (const j of parseDecisionJudgments(rec.judgments)) {
      if (j.type === "choice" && j.probabilities) {
        for (const opt of Object.keys(j.probabilities)) {
          keys.add(`${j.question}.${opt}`);
        }
      } else if (j.type === "noul") {
        keys.add(j.question);
      }
    }
  }
  return Array.from(keys).sort();
}
