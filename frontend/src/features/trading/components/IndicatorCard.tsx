import type { MovingAverageLine } from "../types";

interface Props {
  line: MovingAverageLine;
  visible: boolean;
  onToggle: () => void;
}

export function IndicatorCard({ line, visible, onToggle }: Props) {
  return (
    <button className="indicator" onClick={onToggle} aria-pressed={visible}>
      <span style={{ color: line.color }}>SMA {line.period}</span>
      <span>{line.points.at(-1)?.value.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) ?? "—"}</span>
      <span aria-hidden="true">{visible ? "✓" : "+"}</span>
    </button>
  );
}
