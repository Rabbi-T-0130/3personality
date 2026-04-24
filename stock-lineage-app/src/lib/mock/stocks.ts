import { StockInput } from "@/src/types/evaluation";

// Mock data is intentionally shaped like future API output so the data source
// can be swapped later without changing evaluator interfaces.
export const sampleStocks: StockInput[] = [
  {
    symbol: "7974.T",
    name: "任天堂",
    sector: "Entertainment",
    category: "長期安定",
    tags: ["ゲーム", "IP", "日本株"],
    price: 8420,
    quality: { profitability: 8, balanceSheet: 8, governance: 8 },
    timing: {
      trend: 7,
      valuation: 6,
      recentExecution: 8,
      declineFromRecentHigh: 12,
      trendState: "UPTREND",
      declineReason: "新ハード期待と既存IPの再評価で押し目が浅い"
    },
    story: { themeStrength: 8, momentum: 8 },
    risk: { cyclicality: 4, debtPressure: 2, headlineRisk: 4 },
    notes: ["IP・ハード・ソフトの複合展開が強み", "新型機サイクルの期待が先行しやすい"]
  },
  {
    symbol: "285A.T",
    name: "キオクシア",
    sector: "Semiconductors",
    category: "半導体",
    tags: ["AI", "半導体", "メモリ"],
    price: 2120,
    quality: { profitability: 6, balanceSheet: 6, governance: 6 },
    timing: {
      trend: 5,
      valuation: 6,
      recentExecution: 6,
      declineFromRecentHigh: 28,
      trendState: "SIDEWAYS",
      declineReason: "メモリ市況と上場後の需給で値動きが不安定"
    },
    story: { themeStrength: 7, momentum: 6 },
    risk: { cyclicality: 8, debtPressure: 5, headlineRisk: 6 },
    notes: ["AI向けストレージ需要の恩恵候補", "市況と供給調整の影響を受けやすい"]
  },
  {
    symbol: "1605.T",
    name: "INPEX",
    sector: "Energy",
    category: "長期安定",
    tags: ["資源", "高配当", "エネルギー"],
    price: 2395,
    quality: { profitability: 8, balanceSheet: 8, governance: 7 },
    timing: {
      trend: 6,
      valuation: 8,
      recentExecution: 7,
      declineFromRecentHigh: 18,
      trendState: "SIDEWAYS",
      declineReason: "原油価格の調整と資源株全体の利益確定"
    },
    story: { themeStrength: 6, momentum: 6 },
    risk: { cyclicality: 7, debtPressure: 3, headlineRisk: 5 },
    notes: ["資源価格と株主還元が投資判断の中心", "商品価格の逆風局面では評価が縮みやすい"]
  },
  {
    symbol: "8058.T",
    name: "三菱商事",
    sector: "Trading",
    category: "商社",
    tags: ["商社", "高配当", "資源"],
    price: 3550,
    quality: { profitability: 8, balanceSheet: 8, governance: 8 },
    timing: {
      trend: 6,
      valuation: 7,
      recentExecution: 6,
      declineFromRecentHigh: 14,
      trendState: "SIDEWAYS",
      declineReason: "資源価格調整と商社株の利益確定"
    },
    story: { themeStrength: 7, momentum: 6 },
    risk: { cyclicality: 5, debtPressure: 2, headlineRisk: 4 },
    notes: ["資源・非資源の分散が効く総合商社", "株主還元の継続性が評価軸"]
  },
  {
    symbol: "6501.T",
    name: "日立製作所",
    sector: "Industrial Technology",
    category: "長期安定",
    tags: ["AI", "インフラ", "DX"],
    price: 3820,
    quality: { profitability: 8, balanceSheet: 8, governance: 8 },
    timing: {
      trend: 7,
      valuation: 6,
      recentExecution: 7,
      declineFromRecentHigh: 10,
      trendState: "UPTREND",
      declineReason: "上昇基調の中の短期調整"
    },
    story: { themeStrength: 8, momentum: 7 },
    risk: { cyclicality: 4, debtPressure: 2, headlineRisk: 4 },
    notes: ["インフラ・IT・DXの複合テーマが強い", "大型安定株として監視しやすい"]
  },
  {
    symbol: "6861.T",
    name: "キーエンス",
    sector: "Factory Automation",
    category: "高成長",
    tags: ["FA", "高収益", "成長株"],
    price: 69800,
    quality: { profitability: 10, balanceSheet: 10, governance: 8 },
    timing: {
      trend: 6,
      valuation: 4,
      recentExecution: 7,
      declineFromRecentHigh: 16,
      trendState: "SIDEWAYS",
      declineReason: "高バリュエーション銘柄の調整"
    },
    story: { themeStrength: 7, momentum: 6 },
    risk: { cyclicality: 4, debtPressure: 1, headlineRisk: 3 },
    notes: ["収益性の高さが際立つ", "高評価ゆえ押し目の質が重要"]
  },
  {
    symbol: "6857.T",
    name: "アドバンテスト",
    sector: "Semiconductors",
    category: "半導体",
    tags: ["AI", "半導体", "検査装置"],
    price: 6120,
    quality: { profitability: 8, balanceSheet: 7, governance: 7 },
    timing: {
      trend: 8,
      valuation: 5,
      recentExecution: 8,
      declineFromRecentHigh: 9,
      trendState: "UPTREND",
      declineReason: "上昇波動の中での小休止"
    },
    story: { themeStrength: 9, momentum: 8 },
    risk: { cyclicality: 6, debtPressure: 2, headlineRisk: 5 },
    notes: ["AI向け半導体検査需要の恩恵", "テーマ性は強いが変動も大きい"]
  },
  {
    symbol: "8035.T",
    name: "東京エレクトロン",
    sector: "Semiconductors",
    category: "半導体",
    tags: ["AI", "半導体", "製造装置"],
    price: 35800,
    quality: { profitability: 9, balanceSheet: 8, governance: 8 },
    timing: {
      trend: 7,
      valuation: 5,
      recentExecution: 8,
      declineFromRecentHigh: 11,
      trendState: "UPTREND",
      declineReason: "高値圏からの健全な調整"
    },
    story: { themeStrength: 9, momentum: 8 },
    risk: { cyclicality: 6, debtPressure: 2, headlineRisk: 4 },
    notes: ["半導体設備投資の中心銘柄", "中長期のAI投資拡大の恩恵候補"]
  },
  {
    symbol: "5803.T",
    name: "フジクラ",
    sector: "Electric Wire",
    category: "AIインフラ",
    tags: ["AI", "電線", "データセンター"],
    price: 3240,
    quality: { profitability: 7, balanceSheet: 6, governance: 6 },
    timing: {
      trend: 8,
      valuation: 6,
      recentExecution: 8,
      declineFromRecentHigh: 7,
      trendState: "UPTREND",
      declineReason: "強いトレンド内の浅い押し"
    },
    story: { themeStrength: 9, momentum: 8 },
    risk: { cyclicality: 5, debtPressure: 3, headlineRisk: 5 },
    notes: ["AIインフラ関連として物色されやすい", "テーマ主導で値動きが速い"]
  },
  {
    symbol: "8053.T",
    name: "住友商事",
    sector: "Trading",
    category: "商社",
    tags: ["商社", "高配当", "バリュー"],
    price: 4120,
    quality: { profitability: 8, balanceSheet: 8, governance: 8 },
    timing: {
      trend: 6,
      valuation: 7,
      recentExecution: 6,
      declineFromRecentHigh: 13,
      trendState: "SIDEWAYS",
      declineReason: "バリュー株ローテーションの一服"
    },
    story: { themeStrength: 6, momentum: 6 },
    risk: { cyclicality: 5, debtPressure: 2, headlineRisk: 4 },
    notes: ["商社内でも安定感が高い", "還元と資源価格のバランスが鍵"]
  },
  {
    symbol: "7011.T",
    name: "三菱重工業",
    sector: "Defense",
    category: "防衛",
    tags: ["防衛", "インフラ", "国策"],
    price: 2760,
    quality: { profitability: 7, balanceSheet: 6, governance: 7 },
    timing: {
      trend: 8,
      valuation: 6,
      recentExecution: 8,
      declineFromRecentHigh: 8,
      trendState: "UPTREND",
      declineReason: "強い上昇トレンドの途中調整"
    },
    story: { themeStrength: 9, momentum: 8 },
    risk: { cyclicality: 4, debtPressure: 4, headlineRisk: 5 },
    notes: ["防衛・エネルギー・インフラが追い風", "国策テーマで注目度が高い"]
  },
  {
    symbol: "7012.T",
    name: "川崎重工業",
    sector: "Defense",
    category: "防衛",
    tags: ["防衛", "重工", "国策"],
    price: 8420,
    quality: { profitability: 6, balanceSheet: 5, governance: 6 },
    timing: {
      trend: 8,
      valuation: 6,
      recentExecution: 7,
      declineFromRecentHigh: 10,
      trendState: "UPTREND",
      declineReason: "急騰後の利確をこなしている"
    },
    story: { themeStrength: 9, momentum: 8 },
    risk: { cyclicality: 5, debtPressure: 4, headlineRisk: 6 },
    notes: ["防衛テーマで資金が入りやすい", "値幅が大きくボラティリティに注意"]
  }
];

export function getSampleStock(symbol: string): StockInput | undefined {
  // Future API integration point:
  // replace local lookup with a repository/client that fetches stock input data.
  return sampleStocks.find((stock) => stock.symbol === symbol);
}
