import { StrategyResult } from "@/src/types/evaluation";

export function clampConfidence(value: number) {
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

export function buildStrategyResult(
  name: string,
  weight: number,
  confidence: number,
  matched: boolean,
  reason: string
): StrategyResult {
  const normalizedConfidence = clampConfidence(confidence);

  return {
    name,
    weight,
    matched,
    confidence: normalizedConfidence,
    score: Math.round(weight * normalizedConfidence * 10) / 10,
    reason
  };
}
