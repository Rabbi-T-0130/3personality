import {
  IndicatorSnapshot,
  MacdSnapshot,
  MarketSnapshot,
  TrendSlope,
  TrendState
} from "@/src/types/evaluation";

type YahooChartResponse = {
  chart?: {
    result?: Array<{
      meta?: {
        regularMarketPrice?: number;
        longName?: string;
        shortName?: string;
      };
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          close?: Array<number | null>;
        }>;
      };
    }>;
    error?: {
      description?: string;
    };
  };
};

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function calculateEmaSeries(values: number[], period: number) {
  if (values.length === 0) {
    return [] as number[];
  }

  const multiplier = 2 / (period + 1);
  const series: number[] = [values[0]];

  for (let index = 1; index < values.length; index += 1) {
    series.push(values[index] * multiplier + series[index - 1] * (1 - multiplier));
  }

  return series.map(round);
}

function calculateRsiSeries(values: number[], period: number) {
  if (values.length <= period) {
    return [] as number[];
  }

  const changes = values.slice(1).map((value, index) => value - values[index]);
  let averageGain = average(changes.slice(0, period).map((value) => (value > 0 ? value : 0)));
  let averageLoss = average(changes.slice(0, period).map((value) => (value < 0 ? Math.abs(value) : 0)));
  const rsiSeries: number[] = [];

  for (let index = period; index < changes.length; index += 1) {
    const change = changes[index];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    averageGain = (averageGain * (period - 1) + gain) / period;
    averageLoss = (averageLoss * (period - 1) + loss) / period;

    if (averageLoss === 0) {
      rsiSeries.push(100);
      continue;
    }

    const relativeStrength = averageGain / averageLoss;
    rsiSeries.push(round(100 - 100 / (1 + relativeStrength)));
  }

  return rsiSeries;
}

function toSlope(current: number, previous: number): TrendSlope {
  if (current > previous + 0.02) {
    return "UP";
  }

  if (current < previous - 0.02) {
    return "DOWN";
  }

  return "FLAT";
}

function calculateMacdSnapshot(values: number[]): MacdSnapshot | null {
  if (values.length < 35) {
    return null;
  }

  const ema12 = calculateEmaSeries(values, 12);
  const ema26 = calculateEmaSeries(values, 26);
  const macdSeries = values.map((_, index) => round(ema12[index] - ema26[index]));
  const signalSeries = calculateEmaSeries(macdSeries, 9);
  const histogramSeries = macdSeries.map((value, index) => round(value - signalSeries[index]));
  const lastIndex = histogramSeries.length - 1;
  const previousIndex = histogramSeries.length - 2;

  return {
    macd: macdSeries[lastIndex],
    signal: signalSeries[lastIndex],
    histogram: histogramSeries[lastIndex],
    bullish: macdSeries[lastIndex] > signalSeries[lastIndex],
    crossedUp: macdSeries[previousIndex] <= signalSeries[previousIndex] && macdSeries[lastIndex] > signalSeries[lastIndex],
    slope: toSlope(histogramSeries[lastIndex], histogramSeries[previousIndex])
  };
}

function buildPriceSeries(payload: YahooChartResponse) {
  const result = payload.chart?.result?.[0];
  const timestamps = result?.timestamp ?? [];
  const closes = result?.indicators?.quote?.[0]?.close ?? [];

  return timestamps.reduce<number[]>((series, timestamp, index) => {
    const close = closes[index];

    if (typeof close === "number" && Number.isFinite(timestamp)) {
      series.push(close);
    }

    return series;
  }, []);
}

async function fetchPriceSeries(symbol: string, range: string, interval: string) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?interval=${interval}&range=${range}&includePrePost=false&events=div%2Csplits`;
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0"
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`価格データ取得に失敗しました (${response.status})`);
  }

  const payload = (await response.json()) as YahooChartResponse;
  const errorMessage = payload.chart?.error?.description;

  if (errorMessage) {
    throw new Error(errorMessage);
  }

  const result = payload.chart?.result?.[0];
  const closes = buildPriceSeries(payload);

  if (!result || closes.length === 0) {
    throw new Error("価格履歴を取得できませんでした");
  }

  return {
    closes,
    price: result.meta?.regularMarketPrice ?? closes[closes.length - 1],
    name: result.meta?.longName ?? result.meta?.shortName ?? symbol
  };
}

function compressSeries(values: number[], size: number) {
  const compressed: number[] = [];

  for (let index = size - 1; index < values.length; index += size) {
    compressed.push(values[index]);
  }

  if (values.length % size !== 0) {
    compressed.push(values[values.length - 1]);
  }

  return compressed;
}

function detectTrendState(prices: number[], ema20: number | null): TrendState {
  if (prices.length < 10 || ema20 === null) {
    return "SIDEWAYS";
  }

  const latestAverage = average(prices.slice(-5));
  const previousAverage = average(prices.slice(-10, -5));
  const currentPrice = prices[prices.length - 1];

  if (latestAverage > previousAverage * 1.01 && currentPrice >= ema20) {
    return "UPTREND";
  }

  if (latestAverage < previousAverage * 0.99 && currentPrice < ema20) {
    return "DOWNTREND";
  }

  return "SIDEWAYS";
}

function buildIndicators(dailyPrices: number[], hourlyPrices: number[]): IndicatorSnapshot {
  const fourHourPrices = compressSeries(hourlyPrices, 4);
  const ema9DailySeries = calculateEmaSeries(dailyPrices, 9);
  const ema20DailySeries = calculateEmaSeries(dailyPrices, 20);
  const ema9HourlySeries = calculateEmaSeries(hourlyPrices, 9);
  const rsiSeries = calculateRsiSeries(dailyPrices, 14);

  return {
    ema9Daily: ema9DailySeries.at(-1) ?? null,
    ema20Daily: ema20DailySeries.at(-1) ?? null,
    ema9Hourly: ema9HourlySeries.at(-1) ?? null,
    rsi14Daily: rsiSeries.at(-1) ?? null,
    rsi14Previous: rsiSeries.at(-2) ?? null,
    macdDaily: calculateMacdSnapshot(dailyPrices),
    macdFourHour: calculateMacdSnapshot(fourHourPrices),
    macdOneHour: calculateMacdSnapshot(hourlyPrices)
  };
}

export async function fetchYahooMarketSnapshot(symbol: string): Promise<MarketSnapshot> {
  const dailyData = await fetchPriceSeries(symbol, "3mo", "1d");
  let hourlyPrices: number[] = [];

  try {
    const hourlyData = await fetchPriceSeries(symbol, "1mo", "60m");
    hourlyPrices = hourlyData.closes;
  } catch {
    hourlyPrices = [];
  }

  const indicators = buildIndicators(dailyData.closes, hourlyPrices);
  const currentPrice = round(dailyData.price);
  const recentHigh = round(Math.max(...dailyData.closes));
  const declineFromRecentHigh = recentHigh === 0 ? 0 : round(((recentHigh - currentPrice) / recentHigh) * 100);
  const priceChange5d =
    dailyData.closes.length >= 6
      ? round(((currentPrice - dailyData.closes[dailyData.closes.length - 6]) / dailyData.closes[dailyData.closes.length - 6]) * 100)
      : 0;
  const trendState = detectTrendState(dailyData.closes, indicators.ema20Daily);

  return {
    symbol,
    name: dailyData.name,
    price: currentPrice,
    recentHigh,
    declineFromRecentHigh,
    ema9: indicators.ema9Daily,
    trendState,
    historyDays: dailyData.closes.length,
    priceChange5d,
    fetchedAt: new Date().toISOString(),
    source: "LIVE",
    indicators
  };
}

// Future extension points:
// - Replace these simplified indicators with fuller technical analysis.
// - Add volume, volatility, and event-aware signals to the market snapshot.
