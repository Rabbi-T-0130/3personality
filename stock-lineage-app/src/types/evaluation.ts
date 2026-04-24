export type Verdict = "BUY" | "WATCH" | "PASS" | "NO_TRADE";
export type TrendState = "UPTREND" | "SIDEWAYS" | "DOWNTREND";
export type DataSource = "LIVE" | "MOCK";
export type TrendSlope = "UP" | "DOWN" | "FLAT";

export type AnalysisItem = {
  key: string;
  value: string | number;
  note: string;
};

export type MacdSnapshot = {
  macd: number;
  signal: number;
  histogram: number;
  bullish: boolean;
  crossedUp: boolean;
  slope: TrendSlope;
};

export type IndicatorSnapshot = {
  ema9Daily: number | null;
  ema20Daily: number | null;
  ema9Hourly: number | null;
  rsi14Daily: number | null;
  rsi14Previous: number | null;
  macdDaily: MacdSnapshot | null;
  macdFourHour: MacdSnapshot | null;
  macdOneHour: MacdSnapshot | null;
};

export type MarketSnapshot = {
  symbol: string;
  name: string;
  price: number;
  recentHigh: number;
  declineFromRecentHigh: number;
  ema9: number | null;
  trendState: TrendState;
  historyDays: number;
  priceChange5d: number;
  fetchedAt: string;
  source: DataSource;
  indicators: IndicatorSnapshot;
};

export type StockInput = {
  symbol: string;
  name: string;
  sector: string;
  category: string;
  tags: string[];
  price: number;
  quality: {
    profitability: number;
    balanceSheet: number;
    governance: number;
  };
  timing: {
    trend: number;
    valuation: number;
    recentExecution: number;
    declineFromRecentHigh: number;
    trendState: TrendState;
    declineReason: string;
  };
  story: {
    themeStrength: number;
    momentum: number;
  };
  risk: {
    cyclicality: number;
    debtPressure: number;
    headlineRisk: number;
  };
  notes: string[];
};

export type BullAnalysis = {
  stance: "Bull";
  positives: AnalysisItem[];
  supports: AnalysisItem[];
};

export type BearAnalysis = {
  stance: "Bear";
  concerns: AnalysisItem[];
  risks: AnalysisItem[];
};

export type ScoreBreakdown = {
  enterpriseQuality: {
    score: number;
    max: 30;
    reason: string;
  };
  timing: {
    score: number;
    max: 40;
    reason: string;
  };
  storyMomentum: {
    score: number;
    max: 20;
    reason: string;
  };
  riskFit: {
    score: number;
    max: 10;
    reason: string;
  };
  total: number;
};

export type StrategyResult = {
  name: string;
  weight: number;
  matched: boolean;
  confidence: number;
  score: number;
  reason: string;
};

export type StrategySummary = {
  results: StrategyResult[];
  totalScore: number;
  agreementRate: number;
  matchedCount: number;
  totalStrategies: number;
  averageConfidence: number;
  noTrade: boolean;
  noTradeReasons: string[];
  finalReason: string;
};

export type JudgeDecision = {
  stance: "Judge";
  score: number;
  verdict: Verdict;
  scoreBreakdown: ScoreBreakdown;
  strategySummary: StrategySummary;
  reasons: AnalysisItem[];
  summary: string;
};

export type EvaluationResult = {
  input: StockInput;
  bull: BullAnalysis;
  bear: BearAnalysis;
  judge: JudgeDecision;
  marketSnapshot: MarketSnapshot;
  generatedAt: string;
};
