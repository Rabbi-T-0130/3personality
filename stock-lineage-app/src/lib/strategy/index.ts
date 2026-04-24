import { MarketSnapshot, StockInput, StrategySummary } from "@/src/types/evaluation";
import { runConfluenceStrategy } from "@/src/lib/strategy/confluence";
import { runEarlyEntryStrategy } from "@/src/lib/strategy/early-entry";
import { runEmaPullbackStrategy } from "@/src/lib/strategy/ema";
import { runMacdTrendStrategy } from "@/src/lib/strategy/macd";
import { runRsiMomentumStrategy } from "@/src/lib/strategy/rsi";

function round(value: number) {
  return Math.round(value * 10) / 10;
}

export function runStrategyEngine(stock: StockInput, snapshot: MarketSnapshot): StrategySummary {
  const macd = runMacdTrendStrategy(stock, snapshot);
  const ema = runEmaPullbackStrategy(stock, snapshot);
  const rsi = runRsiMomentumStrategy(stock, snapshot);
  const earlyEntry = runEarlyEntryStrategy(stock, snapshot);
  const confluence = runConfluenceStrategy([macd, ema, rsi, earlyEntry]);
  const results = [macd, ema, confluence, rsi, earlyEntry];
  const totalScore = round(results.reduce((sum, result) => sum + result.score, 0));
  const matchedCount = results.filter((result) => result.matched).length;
  const averageConfidence = round(results.reduce((sum, result) => sum + result.confidence, 0) / results.length);
  const noTradeReasons: string[] = [];

  if (!macd.matched) {
    noTradeReasons.push("上位足のMACD方向が一致していません");
  }

  if (!confluence.matched) {
    noTradeReasons.push("複数条件の一致数が不足しています");
  }

  if (averageConfidence < 0.55) {
    noTradeReasons.push("全体 confidence が不足しています");
  }

  const noTrade = noTradeReasons.length > 0;
  const finalReason = noTrade
    ? noTradeReasons.join(" / ")
    : totalScore >= 80
      ? "主要戦略の方向とタイミングが揃っています"
      : totalScore >= 65
        ? "方向は悪くないものの、一部の手法で確信度が不足しています"
        : "条件一致はあるが、優位性はまだ弱いです";

  return {
    results,
    totalScore,
    agreementRate: totalScore,
    matchedCount,
    totalStrategies: results.length,
    averageConfidence,
    noTrade,
    noTradeReasons,
    finalReason
  };
}
