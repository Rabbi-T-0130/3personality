import { MarketSnapshot, StockInput } from "@/src/types/evaluation";
import { buildStrategyResult } from "@/src/lib/strategy/shared";

const WEIGHT = 30;

export function runMacdTrendStrategy(_stock: StockInput, snapshot: MarketSnapshot) {
  const dailyOk = Boolean(snapshot.indicators.macdDaily?.bullish && snapshot.indicators.macdDaily.slope === "UP");
  const fourHourOk = Boolean(snapshot.indicators.macdFourHour?.bullish && snapshot.indicators.macdFourHour.slope === "UP");
  const oneHourOk = Boolean(snapshot.indicators.macdOneHour?.crossedUp || snapshot.indicators.macdOneHour?.bullish);
  const matchedCount = [dailyOk, fourHourOk, oneHourOk].filter(Boolean).length;
  const confidence = matchedCount / 3;
  const matched = dailyOk && fourHourOk && oneHourOk;
  const reason = matched
    ? "上位足MACDが上向きで、1時間足も初動方向に一致しています"
    : `日足:${dailyOk ? "OK" : "NG"} / 4時間足:${fourHourOk ? "OK" : "NG"} / 1時間足:${oneHourOk ? "OK" : "NG"}`;

  return buildStrategyResult("macd_trend_filter", WEIGHT, confidence, matched, reason);
}
