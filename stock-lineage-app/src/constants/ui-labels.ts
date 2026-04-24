import type { DataSource, TrendState, Verdict } from "@/src/types/evaluation";

export const uiLabels = {
  appBadge: "株評価 MVP",
  pageTitle: "3人格で単一銘柄を評価",
  pageDescription:
    "価格データと複数戦略を重み付きで統合し、なぜその判定になったかを再現できる最小構成です。Judge が各戦略の一致率を集約して最終判断を出します。",
  sampleStock: "サンプル銘柄",
  symbolInput: "銘柄コード",
  symbolHint: "例: 7974.T / 1605.T / AAPL",
  evaluate: "データ取得して評価",
  evaluating: "取得して評価中...",
  evaluationFailed: "評価に失敗しました",
  unknownError: "不明なエラーが発生しました",
  emptyState: "銘柄コードを入力して「データ取得して評価」を押すと結果が表示されます。",
  sections: {
    bull: "強気材料",
    bear: "弱気材料",
    judge: "最終判断",
    json: "JSON 出力"
  },
  groups: {
    positives: "強気ポイント",
    supports: "補足材料",
    concerns: "懸念点",
    risks: "リスク",
    judgeReasons: "判断根拠",
    strategyResults: "戦略別評価",
    noTradeReasons: "NO TRADE 理由"
  },
  judge: {
    verdict: "最終判定",
    score: "統合スコア",
    enterpriseQuality: "企業の質",
    timing: "タイミング",
    storyMomentum: "ストーリー / テーマ / 需給",
    riskFit: "リスク適合性",
    agreementRate: "総合一致率",
    finalReason: "最終理由",
    averageConfidence: "平均 confidence"
  },
  market: {
    currentPrice: "現在価格",
    recentHigh: "直近高値",
    declineFromRecentHigh: "高値からの下落率",
    trend: "トレンド",
    ema9: "9日EMA",
    dataSource: "データ元",
    category: "カテゴリ",
    tags: "タグ"
  },
  analysisKeys: {
    sectorPosition: "事業領域",
    qualityBase: "企業基盤",
    themeStrength: "テーマの強さ",
    trendState: "トレンド",
    recentExecution: "直近の実行力",
    note: "補足",
    declineFromRecentHigh: "高値からの下落率",
    declineReason: "下落理由",
    valuation: "バリュエーション",
    cyclicality: "景気循環リスク",
    headlineRisk: "ヘッドラインリスク",
    bullCount: "強気要素数",
    bearCount: "注意要素数",
    judgeVerdict: "最終判定"
  } as Record<string, string>,
  strategyNames: {
    macd_trend_filter: "MACD方向確認",
    ema_pullback: "EMA押し目",
    confluence_quality: "条件一致品質",
    rsi_momentum: "RSI勢い",
    early_entry: "9EMA初動"
  } as Record<string, string>
};

export const verdictLabels: Record<Verdict, string> = {
  BUY: "買い",
  WATCH: "様子見",
  PASS: "見送り",
  NO_TRADE: "NO TRADE"
};

export const trendStateLabels: Record<TrendState, string> = {
  UPTREND: "上昇トレンド",
  SIDEWAYS: "もみ合い",
  DOWNTREND: "下降トレンド"
};

export const dataSourceLabels: Record<DataSource, string> = {
  LIVE: "実データ",
  MOCK: "モック"
};
