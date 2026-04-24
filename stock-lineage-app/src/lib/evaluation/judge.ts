import {
  BearAnalysis,
  BullAnalysis,
  JudgeDecision,
  MarketSnapshot,
  StockInput,
  Verdict
} from "@/src/types/evaluation";
import { buildScoreBreakdown } from "@/src/lib/evaluation/scoring";
import { runStrategyEngine } from "@/src/lib/strategy";

function pickVerdict(strategyScore: number, noTrade: boolean): Verdict {
  if (noTrade) {
    return "NO_TRADE";
  }

  if (strategyScore >= 80) {
    return "BUY";
  }

  if (strategyScore >= 65) {
    return "WATCH";
  }

  return "PASS";
}

export function runJudgeEvaluator(
  stock: StockInput,
  marketSnapshot: MarketSnapshot,
  bull: BullAnalysis,
  bear: BearAnalysis
): JudgeDecision {
  const scoreBreakdown = buildScoreBreakdown(stock);
  const strategySummary = runStrategyEngine(stock, marketSnapshot);
  const verdict = pickVerdict(strategySummary.totalScore, strategySummary.noTrade);

  return {
    stance: "Judge",
    score: strategySummary.totalScore,
    verdict,
    scoreBreakdown,
    strategySummary,
    reasons: [
      {
        key: "bullCount",
        value: bull.positives.length,
        note: "Bull が拾った強気要素数"
      },
      {
        key: "bearCount",
        value: bear.concerns.length + bear.risks.length,
        note: "Bear が拾った注意要素数"
      },
      {
        key: "judgeVerdict",
        value: verdict,
        note: strategySummary.finalReason
      }
    ],
    summary: strategySummary.finalReason
  };
}
