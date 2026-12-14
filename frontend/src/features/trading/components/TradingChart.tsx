"use client";

import {
  CandlestickSeries,
  CrosshairMode,
  LineStyle,
  LineSeries,
  createChart,
  type CandlestickData,
  type ISeriesApi,
  type LineData,
  type Time
} from "lightweight-charts";
import { useEffect, useRef, useState } from "react";
import type { Candle, PriceLine, SmaLines } from "../types";

interface TradingChartProps {
  readonly candles: readonly Candle[];
  readonly smaLines: SmaLines;
  readonly priceLines?: readonly PriceLine[];
}

interface TooltipState {
  readonly left: number;
  readonly top: number;
  readonly candle: CandlestickData<Time>;
  readonly lines: readonly {
    readonly label: string;
    readonly color: string;
    readonly value?: number;
  }[];
}

function getLineValue(series: ISeriesApi<"Line", Time>, data: ReadonlyMap<unknown, unknown>): number | undefined {
  const point = data.get(series) as LineData<Time> | undefined;
  return point?.value;
}

export function TradingChart({ candles, smaLines, priceLines = [] }: TradingChartProps) {
  const chartElementRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const [windowSize, setWindowSize] = useState(90);
  const [reset, setReset] = useState(0);

  useEffect(() => {
    const element = chartElementRef.current;
    if (!element) {
      return undefined;
    }

    setTooltip(null);
    const formatter = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 6 });
    const chart = createChart(element, {
      localization: { locale: "pt-BR", priceFormatter: (price: number) => formatter.format(price) },
      width: element.clientWidth,
      height: element.clientHeight,
      layout: {
        background: { color: "#101923" },
        textColor: "#a2b5c9"
      },
      grid: {
        vertLines: { color: "#1c2937" },
        horzLines: { color: "#1c2937" }
      },
      crosshair: {
        mode: CrosshairMode.Normal
      },
      rightPriceScale: {
        borderColor: "#27313d"
      },
      timeScale: {
        borderColor: "#27313d",
        timeVisible: true,
        fixLeftEdge: true,
        fixRightEdge: true
      }
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      priceFormat: candles[0].close < 2
        ? { type: "price", precision: 4, minMove: 0.0001 }
        : { type: "price", precision: 2, minMove: 0.01 },
      upColor: "#44d6be",
      downColor: "#ff7e82",
      borderUpColor: "#44d6be",
      borderDownColor: "#ff7e82",
      wickUpColor: "#44d6be",
      wickDownColor: "#ff7e82"
    });
    const movingAverageSeries = smaLines.map((line) => chart.addSeries(LineSeries, { color: line.color, lineWidth: 2, lastValueVisible: false, priceLineVisible: false }));

    candleSeries.setData(candles.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));
    movingAverageSeries.forEach((series, index) => {
      series.setData([...(smaLines[index]?.points ?? [])]);
    });
    priceLines.forEach((line) => {
      candleSeries.createPriceLine({
        price: line.value,
        color: line.color,
        lineWidth: 2,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: line.label
      });
    });
    const frame = () => chart.timeScale().setVisibleLogicalRange({
      from: candles.length - windowSize, to: candles.length - 1
    });
    frame();

    const resizeObserver = new ResizeObserver(([entry]) => {
      chart.applyOptions({ width: entry.contentRect.width, height: entry.contentRect.height });
      frame();
    });

    resizeObserver.observe(element);

    chart.subscribeCrosshairMove((param) => {
      if (!param.point || !param.time) {
        setTooltip(null);
        return;
      }

      const candle = param.seriesData.get(candleSeries) as CandlestickData<Time> | undefined;
      if (!candle) {
        setTooltip(null);
        return;
      }

      setTooltip({
        left: Math.min(param.point.x + 16, Math.max(element.clientWidth - 220, 0)),
        top: 8,
        candle,
        lines: movingAverageSeries.map((series, index) => ({
          label: `SMA ${smaLines[index]?.period ?? ""}`.trim(),
          color: smaLines[index]?.color ?? "#a2b5c9",
          value: getLineValue(series, param.seriesData as ReadonlyMap<unknown, unknown>)
        }))
      });
    });

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [candles, smaLines, priceLines, windowSize, reset]);

  return (
    <div className="chart">
      <div className="relative overflow-hidden" onPointerLeave={() => setTooltip(null)}>
        <div ref={chartElementRef} className="canvas" />
      {tooltip ? (
        <div
          className="pointer-events-none absolute z-10 w-52 rounded-md border border-chart-border bg-[#0f141b]/95 p-3 text-xs shadow-xl"
          style={{ left: tooltip.left, top: tooltip.top }}
        >
          <p className="font-semibold text-white">Abertura {tooltip.candle.open}<br />
            Máxima {tooltip.candle.high}<br />
            Mínima {tooltip.candle.low}<br />
            Fechamento {tooltip.candle.close}</p>
          <div className="mt-2 space-y-1">
            {tooltip.lines.map((line) => (
              <p key={line.label} style={{ color: line.color }}>
                {line.label} {line.value?.toFixed(2) ?? "-"}
              </p>
            ))}
          </div>
        </div>
      ) : null}
      </div>
      <div className="frame">
        <span>Arraste para explorar</span>
        {[90, 300].map(size => (
          <button key={size} aria-pressed={windowSize === size}
            onClick={() => { setWindowSize(size); setReset(reset + 1); }}>
            {size} velas
          </button>
        ))}
      </div>
      <details className="candle-data">
        <summary>Consultar as últimas cinco velas</summary>
        <div className="overflow-auto" tabIndex={0}>
          <table>
            <thead><tr><th>Início (UTC)</th><th>Abertura</th><th>Máxima</th><th>Mínima</th><th>Fechamento</th></tr></thead>
            <tbody>
              {candles.slice(-5).map(candle => (
                <tr key={Number(candle.time)}>
                  <td>{new Date(Number(candle.time) * 1000).toLocaleString("pt-BR", { timeZone: "UTC" })}</td>
                  {[candle.open, candle.high, candle.low, candle.close].map((price, i) => (
                    <td key={i}>{price.toLocaleString("pt-BR", { maximumFractionDigits: 6 })}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
