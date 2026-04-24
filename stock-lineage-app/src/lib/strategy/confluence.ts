import { StrategyResult } from "@/src/types/evaluation";
import { buildStrategyResult } from "@/src/lib/strategy/shared";

const WEIGHT = 20;

export function runConfluenceStrategy(results: StrategyResult[]) {
  const matchedCount = results.filter((result) => result.matched).length;
  const averageConfidence = results.reduce((sum, result) => sum + result.confidence, 0) / results.length;
  const confidence = matchedCount / results.length * 0.7 + averageConfidence * 0.3;
  const matched = matchedCount >= 3;
  const reason = matched
    ? `${matchedCount}/${results.length} の主要条件が一致しており、単独シグナル依存ではありません`
    : `${matchedCount}/${results.length} しか一致しておらず、条件不足です`;

  return buildStrategyResult("confluence_quality", WEIGHT, confidence, matched, reason);
}
