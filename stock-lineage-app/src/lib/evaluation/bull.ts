import { BullAnalysis, StockInput } from "@/src/types/evaluation";

export function runBullEvaluator(stock: StockInput): BullAnalysis {
  return {
    stance: "Bull",
    positives: [
      {
        key: "sectorPosition",
        value: stock.sector,
        note: `${stock.name} は ${stock.sector} 領域で投資テーマを持つ`
      },
      {
        key: "qualityBase",
        value: stock.quality.profitability + stock.quality.balanceSheet,
        note: "収益性と財務の合計で企業の土台を確認"
      },
      {
        key: "themeStrength",
        value: stock.story.themeStrength,
        note: "テーマの強さが需要期待を支える"
      }
    ],
    supports: [
      {
        key: "trendState",
        value: stock.timing.trendState,
        note: "現在のトレンド状態"
      },
      {
        key: "recentExecution",
        value: stock.timing.recentExecution,
        note: "足元の実行力"
      },
      {
        key: "note",
        value: stock.notes[0] ?? "-",
        note: "補足メモ"
      }
    ]
  };
}
