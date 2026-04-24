import { BearAnalysis, StockInput } from "@/src/types/evaluation";

export function runBearEvaluator(stock: StockInput): BearAnalysis {
  return {
    stance: "Bear",
    concerns: [
      {
        key: "declineFromRecentHigh",
        value: `${stock.timing.declineFromRecentHigh}%`,
        note: "直近高値からの下落率"
      },
      {
        key: "declineReason",
        value: stock.timing.declineReason,
        note: "下落理由"
      },
      {
        key: "valuation",
        value: stock.timing.valuation,
        note: "バリュエーション評価"
      }
    ],
    risks: [
      {
        key: "cyclicality",
        value: stock.risk.cyclicality,
        note: "景気循環リスク"
      },
      {
        key: "headlineRisk",
        value: stock.risk.headlineRisk,
        note: "ヘッドラインリスク"
      },
      {
        key: "note",
        value: stock.notes[1] ?? "-",
        note: "補足メモ"
      }
    ]
  };
}
