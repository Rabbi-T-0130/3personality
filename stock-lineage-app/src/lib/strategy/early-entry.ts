import { MarketSnapshot, StockInput } from "@/src/types/evaluation";
import { buildStrategyResult } from "@/src/lib/strategy/shared";

const WEIGHT = 10;

export function runEarlyEntryStrategy(_stock: StockInput, snapshot: MarketSnapshot) {
  const aboveHourlyEma9 = snapshot.indicators.ema9Hourly !== null && snapshot.price >= snapshot.indicators.ema9Hourly;
  const macdKick = Boolean(snapshot.indicators.macdOneHour?.crossedUp || snapshot.indicators.macdOneHour?.bullish);
  const tightPullback = snapshot.declineFromRecentHigh <= 8;
  const matchedCount = [aboveHourlyEma9, macdKick, tightPullback].filter(Boolean).length;
  const confidence = matchedCount / 3;
  const matched = aboveHourlyEma9 && macdKick;
  const reason = matched
    ? "9EMA上抜けと短期初動が噛み合っています"
    : `9EMA上:${aboveHourlyEma9 ? "OK" : "NG"} / 初動MACD:${macdKick ? "OK" : "NG"} / 押し浅い:${tightPullback ? "OK" : "NG"}`;

  return buildStrategyResult("early_entry", WEIGHT, confidence, matched, reason);
}
