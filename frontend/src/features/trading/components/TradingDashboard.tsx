import { useEffect, useMemo, useState } from "react";
import { CRYPTO_ASSETS, TIMEFRAMES, fetchMarketAnalysis, type MarketAnalysisViewModel } from "../services/marketAnalysisService";
import { resolveCryptoPriceLine, type CryptoPriceLineRule } from "../utils/cryptoPriceLines";
import type { PriceLine, Timeframe } from "../types";
import { AIInsightCard } from "./AIInsightCard";
import { CryptoSelector } from "./CryptoSelector";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { ErrorState } from "./ErrorState";
import { IndicatorCard } from "./IndicatorCard";
import { LineAutomationPanel } from "./LineAutomationPanel";
import { LoadingState } from "./LoadingState";
import { MarketSummary } from "./MarketSummary";
import { TimeframeSelector } from "./TimeframeSelector";
import { TradingChart } from "./TradingChart";

interface TradingDashboardProps {
  readonly authToken?: string;
  readonly onSwitch: () => void;
}

const SOURCE = {
  local: "Simulação local",
  simulated: "API · Simulação",
  binance: "API · Binance"
};

export function TradingDashboard({ authToken, onSwitch }: TradingDashboardProps) {
  const [symbol, setSymbol] = useState(CRYPTO_ASSETS[0].symbol);
  const [interval, setInterval] = useState<Timeframe>("15m");
  const [periods, setPeriods] = useState<readonly number[]>([20, 93, 230]);
  const [hidden, setHidden] = useState<number[]>([]);
  const [rules, setRules] = useState<readonly CryptoPriceLineRule[]>([]);
  const [data, setData] = useState<MarketAnalysisViewModel | null>(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError(false);
    fetchMarketAnalysis(symbol, interval, 300, { authToken, movingAveragePeriods: periods, signal: controller.signal })
      .then(next => { if (!controller.signal.aborted) setData(next); })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [symbol, interval, authToken, periods, revision]);

  const averages = useMemo(() => data?.smaLines.filter(line => !hidden.includes(line.period)) ?? [], [data, hidden]);
  const priceLines = useMemo(() => rules.map(rule => resolveCryptoPriceLine(rule, data?.lastPrice ?? 0))
    .filter((line): line is PriceLine => line !== null), [rules, data]);

  return (
    <main className="studio">
      <header className="mast">
        <div className="wordmark">
          <svg aria-hidden="true" width="32" height="34" viewBox="0 0 32 34" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M5 11v21m11-30v23m11-18v22"/>
            <path d="M5 16v11m11-20v13m11-9v11" strokeWidth="8"/>
          </svg>
          ChartFlow AI
        </div>
        <div className="source" role="status">{data ? SOURCE[data.source] : authToken ? "API local" : SOURCE.local}</div>
        <button className="connect" onClick={onSwitch}>{authToken ? "Sair e simular" : "Conectar à API"}</button>
      </header>
      <div className="workbench">
        <section className="plot" aria-label="Estudo de velas">
          <div className="toolbar">
            <CryptoSelector assets={CRYPTO_ASSETS} selectedSymbol={symbol}
              onChange={next => { setSymbol(next); setRules([]); }} />
            <TimeframeSelector timeframes={TIMEFRAMES} selectedTimeframe={interval} onChange={setInterval} />
          </div>
          {error ? (
            <div>
              <ErrorState message="Sem dados da API. Confira a conexão e a sessão ou volte à simulação." />
              <button className="connect" onClick={() => setRevision(revision + 1)}>Tentar novamente</button>
            </div>
          ) : !data ? <LoadingState /> : (
            <>
              <MarketSummary candles={data.candles} />
              <TradingChart candles={data.candles} smaLines={averages} priceLines={priceLines} />
              <AIInsightCard insight={data.aiInsight} />
            </>
          )}
        </section>
        <aside className="tools">
          <h2>Médias móveis</h2>
          <p>Selecione uma média para ocultar ou mostrar sua curva.</p>
          <div className="averages">
            {data?.smaLines.map(line => (
              <IndicatorCard key={line.period} line={line} visible={!hidden.includes(line.period)}
                onToggle={() => setHidden(hidden.includes(line.period)
                  ? hidden.filter(period => period !== line.period) : [...hidden, line.period])} />
            ))}
          </div>
          <LineAutomationPanel key={symbol} lastPrice={data?.lastPrice ?? 0} movingAveragePeriods={periods}
            priceLineRules={rules} onMovingAveragePeriodsChange={next => { setPeriods(next); setHidden([]); }}
            onPriceLineRulesChange={setRules} />
        </aside>
      </div>
      <DisclaimerBanner />
    </main>
  );
}
