"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { dataSourceLabels, trendStateLabels, uiLabels, verdictLabels } from "@/src/constants/ui-labels";
import { sampleStocks } from "@/src/lib/mock/stocks";
import { AnalysisItem, EvaluationResult, StrategyResult, TrendState, Verdict } from "@/src/types/evaluation";

export function EvaluatorDashboard() {
  const [selectedSample, setSelectedSample] = useState(sampleStocks[0]?.symbol ?? "");
  const [symbolInput, setSymbolInput] = useState(sampleStocks[0]?.symbol ?? "");
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleEvaluate() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ symbol: symbolInput.trim() })
      });

      const payload = (await response.json()) as EvaluationResult | { error?: string };

      if (!response.ok) {
        throw new Error("error" in payload ? payload.error : uiLabels.evaluationFailed);
      }

      setResult(payload as EvaluationResult);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : uiLabels.unknownError);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-10 lg:px-10">
      <section className="mb-8 rounded-[32px] border border-slate-200/70 bg-white/80 p-8 shadow-panel backdrop-blur">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-pine">{uiLabels.appBadge}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink">{uiLabels.pageTitle}</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">{uiLabels.pageDescription}</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            {uiLabels.symbolInput}
            <input
              className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-pine"
              value={symbolInput}
              onChange={(event) => setSymbolInput(event.target.value)}
              placeholder={uiLabels.symbolHint}
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            {uiLabels.sampleStock}
            <select
              className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-pine"
              value={selectedSample}
              onChange={(event) => {
                setSelectedSample(event.target.value);
                setSymbolInput(event.target.value);
              }}
            >
              {sampleStocks.map((stock) => (
                <option key={stock.symbol} value={stock.symbol}>
                  {stock.symbol} | {stock.name} | {stock.category}
                </option>
              ))}
            </select>
          </label>

          <button
            className="rounded-2xl bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={handleEvaluate}
            disabled={loading}
          >
            {loading ? uiLabels.evaluating : uiLabels.evaluate}
          </button>
        </div>

        {error ? <p className="mt-4 text-sm font-medium text-ember">{error}</p> : null}
      </section>

      {result ? (
        <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MarketCard label={uiLabels.market.currentPrice} value={`${formatNumber(result.marketSnapshot.price)} ${inferCurrency(result.input.symbol)}`} />
          <MarketCard label={uiLabels.market.declineFromRecentHigh} value={`${result.marketSnapshot.declineFromRecentHigh.toFixed(2)}%`} />
          <MarketCard label={uiLabels.market.trend} value={getDisplayValue(result.marketSnapshot.trendState)} />
          <MarketCard label={uiLabels.market.recentHigh} value={`${formatNumber(result.marketSnapshot.recentHigh)} ${inferCurrency(result.input.symbol)}`} />
          <MarketCard label={uiLabels.market.ema9} value={result.marketSnapshot.ema9 ? `${formatNumber(result.marketSnapshot.ema9)} ${inferCurrency(result.input.symbol)}` : "-"} />
          <MarketCard label={uiLabels.market.dataSource} value={dataSourceLabels[result.marketSnapshot.source]} />
          <MarketCard label={uiLabels.market.category} value={result.input.category} />
          <MarketCard label={uiLabels.market.tags} value={result.input.tags.join(" / ")} />
        </section>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <Panel title={uiLabels.sections.bull}>
            {result ? (
              <div className="space-y-4 text-sm text-slate-700">
                <DetailGrid label={uiLabels.groups.positives} items={result.bull.positives} />
                <DetailGrid label={uiLabels.groups.supports} items={result.bull.supports} />
              </div>
            ) : (
              <EmptyState />
            )}
          </Panel>

          <Panel title={uiLabels.sections.bear}>
            {result ? (
              <div className="space-y-4 text-sm text-slate-700">
                <DetailGrid label={uiLabels.groups.concerns} items={result.bear.concerns} />
                <DetailGrid label={uiLabels.groups.risks} items={result.bear.risks} />
              </div>
            ) : (
              <EmptyState />
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title={uiLabels.sections.judge}>
            {result ? (
              <div className="space-y-5">
                <div className="rounded-[28px] bg-ink px-5 py-6 text-white">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-slate-300">{uiLabels.judge.verdict}</p>
                      <h2 className="mt-2 text-3xl font-bold">{getDisplayValue(result.judge.verdict)}</h2>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-[0.28em] text-slate-300">{uiLabels.judge.score}</p>
                      <p className="mt-2 text-4xl font-bold">{result.judge.score}</p>
                    </div>
                  </div>
                </div>

                <MetricRow label={uiLabels.judge.agreementRate} value={`${result.judge.strategySummary.agreementRate.toFixed(1)}%`} />
                <MetricRow label={uiLabels.judge.averageConfidence} value={result.judge.strategySummary.averageConfidence.toFixed(2)} />
                <MetricRow label={uiLabels.judge.finalReason} value={result.judge.summary} />

                <StrategyList label={uiLabels.groups.strategyResults} items={result.judge.strategySummary.results} />

                {result.judge.strategySummary.noTradeReasons.length > 0 ? (
                  <StringList label={uiLabels.groups.noTradeReasons} items={result.judge.strategySummary.noTradeReasons} />
                ) : null}

                <DetailGrid label={uiLabels.groups.judgeReasons} items={result.judge.reasons} />
              </div>
            ) : (
              <EmptyState />
            )}
          </Panel>
        </div>
      </section>
    </main>
  );
}

function Panel(props: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[28px] border border-slate-200/70 bg-white/80 p-6 shadow-panel backdrop-blur">
      <h2 className="text-lg font-semibold text-ink">{props.title}</h2>
      <div className="mt-4">{props.children}</div>
    </section>
  );
}

function MarketCard(props: { label: string; value: string }) {
  return (
    <section className="rounded-[24px] border border-slate-200/70 bg-white/80 p-5 shadow-panel backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{props.label}</p>
      <p className="mt-3 text-2xl font-bold text-ink">{props.value}</p>
    </section>
  );
}

function MetricRow(props: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{props.label}</p>
      <p className="mt-1 text-sm font-medium text-slate-900">{props.value}</p>
    </div>
  );
}

function StrategyList(props: { label: string; items: StrategyResult[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{props.label}</p>
      <ul className="mt-2 space-y-3">
        {props.items.map((item) => (
          <li key={item.name} className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">{uiLabels.strategyNames[item.name] ?? item.name}：{item.matched ? "一致" : "不一致"}</p>
            <p className="mt-2">信頼度：{Math.round(item.confidence * 100)}%</p>
            <p className="mt-1">score：{item.score.toFixed(1)} / {item.weight}</p>
            <p className="mt-1">理由：{item.reason}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DetailGrid(props: { label: string; items: AnalysisItem[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{props.label}</p>
      <ul className="mt-2 space-y-2">
        {props.items.map((item) => (
          <li key={`${item.key}-${item.value}`} className="rounded-2xl bg-slate-50 px-4 py-3 leading-6 text-slate-700">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{uiLabels.analysisKeys[item.key] ?? item.key}</p>
            <p className="mt-1 font-medium text-slate-900">{getDisplayValue(item.value)}</p>
            <p className="mt-1 text-sm text-slate-600">{item.note}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StringList(props: { label: string; items: string[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{props.label}</p>
      <ul className="mt-2 space-y-2">
        {props.items.map((item) => (
          <li key={item} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function EmptyState() {
  return <p className="rounded-2xl bg-slate-50 px-4 py-8 text-sm text-slate-500">{uiLabels.emptyState}</p>;
}

function getDisplayValue(value: string | number) {
  if (typeof value !== "string") {
    return String(value);
  }

  if (value in verdictLabels) {
    return verdictLabels[value as Verdict];
  }

  if (value in trendStateLabels) {
    return trendStateLabels[value as TrendState];
  }

  return value;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("ja-JP", { maximumFractionDigits: 2 }).format(value);
}

function inferCurrency(symbol: string) {
  return symbol.endsWith(".T") ? "JPY" : "USD";
}
