"use client";

import { type FormEvent, useMemo, useState } from "react";
import type { PriceLine } from "../types";
import {
  resolveCryptoPriceLine,
  type CryptoPriceLineKind,
  type CryptoPriceLineRule
} from "../utils/cryptoPriceLines";
import { parsePeriods } from "../utils/movingAverages";

interface LineAutomationPanelProps {
  readonly lastPrice: number;
  readonly movingAveragePeriods: readonly number[];
  readonly priceLineRules: readonly CryptoPriceLineRule[];
  readonly onMovingAveragePeriodsChange: (periods: readonly number[]) => void;
  readonly onPriceLineRulesChange: (rules: readonly CryptoPriceLineRule[]) => void;
}

const LINE_TYPE_OPTIONS: readonly { readonly value: CryptoPriceLineKind; readonly label: string }[] = [
  { value: "market-cap", label: "Market cap / supply" },
  { value: "target-percent", label: "Variação percentual" },
  { value: "long-liquidation", label: "Liquidação long" },
  { value: "short-liquidation", label: "Liquidação short" },
  { value: "manual-price", label: "Preço manual" }
];

const FIELD_HELP = {
  lineType: "Escolhe qual fórmula será usada para calcular a linha horizontal no gráfico.",
  lineName: "Nome exibido na linha do gráfico e na lista de linhas criadas.",
  marketCap: "Valor de mercado desejado. Com o supply, calcula o preço teórico: market cap dividido pelo supply.",
  supply: "Quantidade circulante do ativo. Usada com market cap para estimar um preço teórico por moeda.",
  targetPercent: "Percentual aplicado sobre o preço atual. Valor positivo cria uma linha acima e negativo cria uma linha abaixo.",
  entryPrice: "Preço de entrada da operação. Usado com a alavancagem para estimar a liquidação aproximada.",
  leverage: "Multiplicador da posição. Quanto maior a alavancagem, mais perto fica a linha de liquidação.",
  manualPrice: "Preço fixo informado manualmente para marcar suporte, resistência, alvo ou alerta visual."
} as const;

export function LineAutomationPanel({
  lastPrice,
  movingAveragePeriods,
  priceLineRules,
  onMovingAveragePeriodsChange,
  onPriceLineRulesChange
}: LineAutomationPanelProps) {
  const [periodError, setPeriodError] = useState(false);
  const [lineError, setLineError] = useState(false);
  const [periodInput, setPeriodInput] = useState(movingAveragePeriods.join(", "));
  const [kind, setKind] = useState<CryptoPriceLineKind>("target-percent");
  const [label, setLabel] = useState("Referência");
  const [marketCap, setMarketCap] = useState("");
  const [circulatingSupply, setCirculatingSupply] = useState("");
  const [entryPrice, setEntryPrice] = useState("");
  const [targetPercent, setTargetPercent] = useState("5");
  const [leverage, setLeverage] = useState("10");
  const [manualPrice, setManualPrice] = useState("");

  const resolvedLines = useMemo(
    () => priceLineRules.map((rule) => resolveCryptoPriceLine(rule, lastPrice)).filter((line): line is PriceLine => line !== null),
    [lastPrice, priceLineRules]
  );

  const handleApplyPeriods = () => {
    const periods = parsePeriods(periodInput);
    setPeriodError(!periods);
    if (periods) {
      onMovingAveragePeriodsChange(periods);
      setPeriodInput(periods.join(", "));
    }
  };

  const handleAddLine = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const rule = createRule();
    const resolved = resolveCryptoPriceLine(rule, lastPrice);

    setLineError(!resolved);
    if (!resolved) {
      return;
    }

    onPriceLineRulesChange([...priceLineRules, rule]);
    setManualPrice("");
  };

  const removeLine = (id: string) => {
    onPriceLineRulesChange(priceLineRules.filter((rule) => rule.id !== id));
  };

  const createRule = (): CryptoPriceLineRule => ({
    id: `line-${Date.now()}`,
    kind,
    label,
    marketCap: toNumber(marketCap),
    circulatingSupply: toNumber(circulatingSupply),
    entryPrice: toNumber(entryPrice),
    targetPercent: toNumber(targetPercent),
    leverage: toNumber(leverage),
    manualPrice: toNumber(manualPrice)
  });

  return (
    <article>
      <div className="mt-4">
        <label htmlFor="periods" className="text-sm text-chart-muted">Períodos das médias</label>
        <div className="mt-2 flex gap-2">
          <input id="periods" value={periodInput} maxLength={32} onChange={event => setPeriodInput(event.target.value)}
            className="h-10 min-w-0 flex-1 rounded-md border border-chart-border bg-chart-background px-3 text-sm text-white" />
          <button type="button" onClick={handleApplyPeriods}
            className="h-10 rounded-md border border-chart-cyan px-3 text-sm font-semibold text-chart-cyan">
            Aplicar
          </button>
        </div>
        {periodError && <p role="alert">Use até seis números de 2 a 300 separados por vírgulas.</p>}
      </div>
      <h2 className="lines-title">Linhas de referência</h2>
      <p>Marque um valor para comparar com o último fechamento.</p>
      <form onSubmit={handleAddLine} className="mt-4 space-y-3">
        <label className="block">
          <FieldLabel label="Tipo de linha" help={FIELD_HELP.lineType} />
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value as CryptoPriceLineKind)}
            className="mt-2 h-10 w-full rounded-md border border-chart-border bg-chart-background px-3 text-sm text-white outline-none focus:border-chart-cyan"
          >
            {LINE_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <FieldLabel label="Nome da linha" help={FIELD_HELP.lineName} />
          <input
            value={label} maxLength={18}
            onChange={(event) => setLabel(event.target.value)}
            className="mt-2 h-10 w-full rounded-md border border-chart-border bg-chart-background px-3 text-sm text-white outline-none focus:border-chart-cyan"
            placeholder="Nome da linha"
          />
        </label>

        {kind === "market-cap" ? (
          <div className="grid grid-cols-2 gap-2">
            <NumberInput value={marketCap} onChange={setMarketCap} label="Market cap" help={FIELD_HELP.marketCap} />
            <NumberInput value={circulatingSupply} onChange={setCirculatingSupply} label="Supply" help={FIELD_HELP.supply} />
          </div>
        ) : null}

        {kind === "target-percent" ? (
          <NumberInput value={targetPercent} onChange={setTargetPercent} label="Variação (%)" help={FIELD_HELP.targetPercent} />
        ) : null}

        {kind === "long-liquidation" || kind === "short-liquidation" ? (
          <div className="grid grid-cols-2 gap-2">
            <NumberInput value={entryPrice} onChange={setEntryPrice} label="Entrada" help={FIELD_HELP.entryPrice} />
            <NumberInput value={leverage} onChange={setLeverage} label="Alavancagem" help={FIELD_HELP.leverage} />
          </div>
        ) : null}

        {kind === "manual-price" ? (
          <NumberInput value={manualPrice} onChange={setManualPrice} label="Preço" help={FIELD_HELP.manualPrice} />
        ) : null}

        {lineError && <p role="alert">Confira os valores. A linha precisa de um preço positivo.</p>}
        <button type="submit" disabled={lastPrice <= 0 || priceLineRules.length >= 6} className="h-10 w-full rounded-md bg-chart-cyan px-3 text-sm font-semibold text-chart-background">
          {priceLineRules.length >= 6 ? "Limite de seis linhas" : "Adicionar linha"}
        </button>
      </form>

      {resolvedLines.length > 0 ? (
        <div className="mt-4 space-y-2">
          {resolvedLines.map((line) => (
            <div key={line.id} className="flex items-center justify-between gap-3 rounded-md border border-chart-border px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{line.label}</p>
                <p className="text-xs text-chart-muted">{line.value.toFixed(4)}</p>
              </div>
              <button type="button" onClick={() => removeLine(line.id)} className="text-sm text-chart-red">
                Remover
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </article>
  );
}

function FieldLabel({ label, help }: { readonly label: string; readonly help: string }) {
  return (
    <span className="flex items-center gap-1.5 text-sm text-chart-muted">
      {label}
      <span tabIndex={0} className="group relative inline-flex h-4 w-4 items-center justify-center rounded-full border border-chart-border text-[10px] font-semibold text-chart-cyan">
        ?
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-56 -translate-x-1/2 rounded-md border border-chart-border bg-[#0f141b] p-2 text-left text-xs font-normal leading-4 text-white shadow-xl group-hover:block group-focus-within:block"
        >
          {help}
        </span>
      </span>
    </span>
  );
}

function NumberInput({
  value,
  onChange,
  label,
  help
}: {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly label: string;
  readonly help: string;
}) {
  return (
    <label className="block min-w-0">
      <FieldLabel label={label} help={help} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-10 w-full rounded-md border border-chart-border bg-chart-background px-3 text-sm text-white outline-none focus:border-chart-cyan"
        inputMode="decimal"
        placeholder={label}
        title={help}
      />
    </label>
  );
}

function toNumber(value: string): number | undefined {
  if (!/^[+-]?\d+(?:[.,]\d+)?$/.test(value.trim())) return undefined;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : undefined;
}
