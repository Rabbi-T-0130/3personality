import { MarketSnapshot, StockInput } from "@/src/types/evaluation";
import { buildStrategyResult } from "@/src/lib/strategy/shared";

const WEIGHT = 25;

export function runEmaPullbackStrategy(_stock: StockInput, snapshot: MarketSnapshot) {
  const ema20 = snapshot.indicators.ema20Daily;
  const ema9 = snapshot.indicators.ema9Daily;
  const aboveEma20 = ema20 !== null && snapshot.price >= ema20;
  const nearEma20 = ema20 !== null && Math.abs(snapshot.price - ema20) / ema20 <= 0.03;
  const rebound = ema9 !== null && snapshot.price >= ema9;
  const matchedCount = [aboveEma20, nearEma20, rebound].filter(Boolean).length;
  const confidence = matchedCount / 3;
  const matched = aboveEma20 && nearEma20 && rebound;
  const reason = matched
    ? "EMA20付近への押しから反発が確認できます"
    : `EMA20上:${aboveEma20 ? "OK" : "NG"} / EMA近辺:${nearEma20 ? "OK" : "NG"} / 反発:${rebound ? "OK" : "NG"}`;

  return buildStrategyResult("ema_pullback", WEIGHT, confidence, matched, reason);
}
