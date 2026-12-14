import type { AIInsight } from "../types";

export function AIInsightCard({ insight }: { insight?: AIInsight }) {
  return (
    <section className="explanation">
      <h2>{insight ? (insight.provider === "openai" ? "Texto experimental da OpenAI" : "Resumo da API por regras") : "Como ler o gráfico"}</h2>
      <p>{insight?.text ?? "Cada vela mostra a abertura, o fechamento, a máxima e a mínima de um intervalo. A média simples (SMA) usa os últimos fechamentos. Compare a curva de 20 períodos com a de 93 e observe qual reage mais rápido."}</p>
    </section>
  );
}
