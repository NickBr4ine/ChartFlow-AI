import type { Candle } from "../types";

export function MarketSummary({ candles }: { candles: readonly Candle[] }) {
  const last = candles.at(-1)!;
  const change = (last.close / candles[0].open - 1) * 100;
  const date = new Date(Number(last.time) * 1000).toLocaleString("pt-BR", {
    dateStyle: "short", timeStyle: "short", timeZone: "UTC"
  });
  return (
    <div className="summary">
      <h1>{last.close.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 6 })} <small>USDT</small></h1>
      <div>
        <b className={change >= 0 ? "rise" : "fall"}>
          {change > 0 ? "+" : ""}{change.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%
        </b> em {candles.length} velas
      </div>
      <span>Última vela em {date} UTC</span>
    </div>
  );
}
