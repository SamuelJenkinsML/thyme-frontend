"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  fetchDecision,
  fetchDecisionCalibration,
  fetchDecisionOutcomes,
  fetchDecisions,
  runDecisionBacktest,
  type CalibrationParams,
  type ListDecisionsParams,
} from "@/lib/api/decisions";
import type { BacktestRequest } from "@/lib/types";

export function useDecisions(params?: ListDecisionsParams) {
  return useQuery({
    queryKey: ["decisions", params ?? {}],
    queryFn: () => fetchDecisions(params),
    refetchInterval: 15_000,
  });
}

export function useDecision(decisionId: string) {
  return useQuery({
    queryKey: ["decision", decisionId],
    queryFn: () => fetchDecision(decisionId),
    enabled: Boolean(decisionId),
  });
}

export function useDecisionOutcomes(decisionId: string, windowDays = 30) {
  return useQuery({
    queryKey: ["decision-outcomes", decisionId, windowDays],
    queryFn: () => fetchDecisionOutcomes(decisionId, windowDays),
    enabled: Boolean(decisionId),
  });
}

export function useDecisionCalibration(params: CalibrationParams | null) {
  return useQuery({
    queryKey: ["decision-calibration", params],
    queryFn: () => fetchDecisionCalibration(params!),
    enabled: Boolean(
      params &&
        params.question.trim().length > 0 &&
        params.positive_outcome.trim().length > 0,
    ),
  });
}

export function useBacktestDecisions() {
  return useMutation({
    mutationFn: (payload: BacktestRequest) => runDecisionBacktest(payload),
  });
}
