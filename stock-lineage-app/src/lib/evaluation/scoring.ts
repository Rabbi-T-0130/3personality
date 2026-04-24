import { ScoreBreakdown, StockInput, TrendState } from "@/src/types/evaluation";

function roundScore(value: number, max: number): number {
  return Math.max(0, Math.min(max, Math.round(value)));
}

function trendStateBonus(trendState: TrendState): number {
  if (trendState === "UPTREND") {
    return 1;
  }

  if (trendState === "SIDEWAYS") {
    return 0;
  }

  return -1;
}

export function buildScoreBreakdown(stock: StockInput): ScoreBreakdown {
  const enterpriseQuality = roundScore(
    ((stock.quality.profitability + stock.quality.balanceSheet + stock.quality.governance) / 30) * 30,
    30
  );

  const rawTimingScore =
    ((stock.timing.trend + stock.timing.valuation + stock.timing.recentExecution) / 30) * 40 +
    trendStateBonus(stock.timing.trendState) -
    stock.timing.declineFromRecentHigh / 20;
  const timing = roundScore(rawTimingScore, 40);

  const storyMomentum = roundScore(
    ((stock.story.themeStrength + stock.story.momentum) / 20) * 20,
    20
  );

  const riskPenaltyBase = stock.risk.cyclicality + stock.risk.debtPressure + stock.risk.headlineRisk;
  const riskFit = roundScore(10 - (riskPenaltyBase / 30) * 10, 10);

  return {
    enterpriseQuality: {
      score: enterpriseQuality,
      max: 30,
      reason: "収益性・財務・ガバナンスの平均から算出"
    },
    timing: {
      score: timing,
      max: 40,
      reason: "トレンド・割安感・実行力に、高値からの下落率とトレンド状態を反映"
    },
    storyMomentum: {
      score: storyMomentum,
      max: 20,
      reason: "テーマ強さとモメンタムから算出"
    },
    riskFit: {
      score: riskFit,
      max: 10,
      reason: "景気循環・負債圧力・ヘッドラインリスクを控除"
    },
    total: enterpriseQuality + timing + storyMomentum + riskFit
  };
}
