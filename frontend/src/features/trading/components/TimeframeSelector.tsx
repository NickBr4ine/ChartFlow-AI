import type { Timeframe } from "../types";

interface TimeframeSelectorProps {
  readonly timeframes: readonly Timeframe[];
  readonly selectedTimeframe: Timeframe;
  readonly onChange: (timeframe: Timeframe) => void;
}

export function TimeframeSelector({ timeframes, selectedTimeframe, onChange }: TimeframeSelectorProps) {
  return (
    <div className="intervals" role="group" aria-label="Duração de cada vela">
      {timeframes.map(timeframe => (
        <button key={timeframe} type="button" aria-pressed={timeframe === selectedTimeframe}
          onClick={() => onChange(timeframe)}>{timeframe}</button>
      ))}
    </div>
  );
}
