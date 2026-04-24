import { EvaluationResult, MarketSnapshot, StockInput } from "@/src/types/evaluation";
import { runBearEvaluator } from "@/src/lib/evaluation/bear";
import { runBullEvaluator } from "@/src/lib/evaluation/bull";
import { runJudgeEvaluator } from "@/src/lib/evaluation/judge";

export function evaluateStock(stock: StockInput, marketSnapshot: MarketSnapshot): EvaluationResult {
  const bull = runBullEvaluator(stock);
  const bear = runBearEvaluator(stock);
  const judge = runJudgeEvaluator(stock, marketSnapshot, bull, bear);

  return {
    input: stock,
    bull,
    bear,
    judge,
    marketSnapshot,
    generatedAt: new Date().toISOString()
  };
}
