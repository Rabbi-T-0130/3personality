import { MarketSnapshot, StockInput } from "@/src/types/evaluation";
import { buildStrategyResult } from "@/src/lib/strategy/shared";

const WEIGHT = 15;

export function runRsiMomentumStrategy(_stock: StockInput, snapshot: MarketSnapshot) {
  const rsi = snapshot.indicators.rsi14Daily;
  const previousRsi = snapshot.indicators.rsi14Previous;
  const over50 = rsi !== null && rsi >= 50;
  const rising = rsi !== null && previousRsi !== null && rsi > previousRsi;
  const breakout = rsi !== null && rsi >= 55;
  const matchedCount = [over50, rising, breakout].filter(Boolean).length;
  const confidence = matchedCount / 3;
  const matched = over50 && rising;
  const reason = matched
    ? `RSI が ${rsi} まで上向きで、勢い改善を確認できます`
    : `RSI50以上:${over50 ? "OK" : "NG"} / 上向き:${rising ? "OK" : "NG"} / 加速:${breakout ? "OK" : "NG"}`;

  return buildStrategyResult("rsi_momentum", WEIGHT, confidence, matched, reason);
}
