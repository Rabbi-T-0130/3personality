import { fetchYahooMarketSnapshot } from "@/src/lib/market-data/yahoo";
import { getSampleStock } from "@/src/lib/mock/stocks";
import { IndicatorSnapshot, MacdSnapshot, MarketSnapshot, StockInput, TrendState } from "@/src/types/evaluation";

function clampScore(value: number) {
  return Math.max(1, Math.min(10, Math.round(value)));
}

function normalizeSymbol(symbol: string) {
  const trimmed = symbol.trim().toUpperCase();

  if (/^\d{4}$/.test(trimmed)) {
    return `${trimmed}.T`;
  }

  return trimmed;
}

function inferValuationScore(declineFromRecentHigh: number, fallback = 5) {
  if (declineFromRecentHigh >= 25) {
    return 8;
  }

  if (declineFromRecentHigh >= 15) {
    return 6;
  }

  if (declineFromRecentHigh <= 5) {
    return 4;
  }

  return fallback;
}

function inferTrendScore(snapshot: MarketSnapshot) {
  let score = snapshot.trendState === "UPTREND" ? 8 : snapshot.trendState === "DOWNTREND" ? 3 : 5;

  if (snapshot.indicators.ema20Daily !== null) {
    if (snapshot.price > snapshot.indicators.ema20Daily) {
      score += 1;
    } else if (snapshot.price < snapshot.indicators.ema20Daily) {
      score -= 1;
    }
  }

  return clampScore(score);
}

function inferRecentExecutionScore(priceChange5d: number) {
  if (priceChange5d >= 7) {
    return 8;
  }

  if (priceChange5d >= 2) {
    return 7;
  }

  if (priceChange5d > -2) {
    return 5;
  }

  if (priceChange5d > -7) {
    return 4;
  }

  return 3;
}

function inferDeclineReason(snapshot: MarketSnapshot) {
  if (snapshot.trendState === "UPTREND") {
    return snapshot.declineFromRecentHigh <= 10
      ? "上昇トレンド継続中の浅い押し目です"
      : "上昇基調の中で一時的な調整が入っています";
  }

  if (snapshot.trendState === "DOWNTREND") {
    return snapshot.indicators.ema20Daily !== null && snapshot.price < snapshot.indicators.ema20Daily
      ? "EMA20 を下回り、下落基調が続いています"
      : "高値圏からの調整が継続しています";
  }

  return "方向感が出にくいもみ合い局面です";
}

function buildGenericStock(symbol: string, snapshot: MarketSnapshot): StockInput {
  return {
    symbol,
    name: snapshot.name,
    sector: "Unknown",
    category: "ウォッチ",
    tags: ["実データ", "自動生成"],
    price: snapshot.price,
    quality: {
      profitability: 5,
      balanceSheet: 5,
      governance: 5
    },
    timing: {
      trend: inferTrendScore(snapshot),
      valuation: inferValuationScore(snapshot.declineFromRecentHigh),
      recentExecution: inferRecentExecutionScore(snapshot.priceChange5d),
      declineFromRecentHigh: snapshot.declineFromRecentHigh,
      trendState: snapshot.trendState,
      declineReason: inferDeclineReason(snapshot)
    },
    story: {
      themeStrength: 5,
      momentum: snapshot.trendState === "UPTREND" ? 6 : snapshot.trendState === "DOWNTREND" ? 4 : 5
    },
    risk: {
      cyclicality: 5,
      debtPressure: 5,
      headlineRisk: 5
    },
    notes: [
      "価格データから戦略エンジン向けの初期値を生成しています",
      "財務・ニュース連携は今後の拡張ポイントです"
    ]
  };
}

function mergeTemplateWithMarketData(template: StockInput, snapshot: MarketSnapshot): StockInput {
  return {
    ...template,
    name: snapshot.name || template.name,
    price: snapshot.price,
    timing: {
      trend: inferTrendScore(snapshot),
      valuation: inferValuationScore(snapshot.declineFromRecentHigh, template.timing.valuation),
      recentExecution: inferRecentExecutionScore(snapshot.priceChange5d),
      declineFromRecentHigh: snapshot.declineFromRecentHigh,
      trendState: snapshot.trendState,
      declineReason: inferDeclineReason(snapshot)
    },
    story: {
      ...template.story,
      momentum: clampScore((template.story.momentum + inferRecentExecutionScore(snapshot.priceChange5d)) / 2)
    }
  };
}

function createMockMacd(bullish: boolean): MacdSnapshot {
  return {
    macd: bullish ? 1.2 : -0.8,
    signal: bullish ? 0.7 : -0.5,
    histogram: bullish ? 0.5 : -0.3,
    bullish,
    crossedUp: bullish,
    slope: bullish ? "UP" : "DOWN"
  };
}

function buildMockIndicators(stock: StockInput): IndicatorSnapshot {
  const bullish = stock.timing.trendState === "UPTREND";
  const neutral = stock.timing.trendState === "SIDEWAYS";
  const ema20Daily = stock.price * (bullish ? 0.98 : neutral ? 1 : 1.03);
  const ema9Daily = stock.price * (bullish ? 0.99 : neutral ? 1 : 1.02);

  return {
    ema9Daily,
    ema20Daily,
    ema9Hourly: stock.price * (bullish ? 0.995 : 1.005),
    rsi14Daily: bullish ? 58 : neutral ? 50 : 43,
    rsi14Previous: bullish ? 54 : neutral ? 49 : 46,
    macdDaily: createMockMacd(bullish),
    macdFourHour: createMockMacd(bullish || neutral),
    macdOneHour: createMockMacd(bullish)
  };
}

function buildMockSnapshot(stock: StockInput): MarketSnapshot {
  const recentHigh = stock.timing.declineFromRecentHigh >= 100
    ? stock.price
    : stock.price / (1 - stock.timing.declineFromRecentHigh / 100);

  return {
    symbol: stock.symbol,
    name: stock.name,
    price: stock.price,
    recentHigh: Math.round(recentHigh * 100) / 100,
    declineFromRecentHigh: stock.timing.declineFromRecentHigh,
    ema9: buildMockIndicators(stock).ema9Daily,
    trendState: stock.timing.trendState,
    historyDays: 0,
    priceChange5d: 0,
    fetchedAt: new Date().toISOString(),
    source: "MOCK",
    indicators: buildMockIndicators(stock)
  };
}

export async function buildStockInputFromSymbol(symbolInput: string) {
  const symbol = normalizeSymbol(symbolInput);
  const template = getSampleStock(symbol);

  try {
    const marketSnapshot = await fetchYahooMarketSnapshot(symbol);
    const stock = template ? mergeTemplateWithMarketData(template, marketSnapshot) : buildGenericStock(symbol, marketSnapshot);

    return {
      stock,
      marketSnapshot
    };
  } catch (error) {
    if (!template) {
      throw error;
    }

    return {
      stock: template,
      marketSnapshot: buildMockSnapshot(template)
    };
  }
}

// Future extension points:
// - Merge real financial statements into quality/risk scoring inputs.
// - Merge news and event data into notes and story signals.
