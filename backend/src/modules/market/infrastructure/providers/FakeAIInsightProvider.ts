import type { AIInsight, RiskLevel, TechnicalSummary } from "../../domain/entities/Market";
import type { AIInsightProvider } from "../../domain/ports/AIInsightProvider";

const DISCLAIMER = "Conteúdo educacional. Sem recomendação de investimento.";

export class FakeAIInsightProvider implements AIInsightProvider {
  async generateInsight(summary: TechnicalSummary): Promise<AIInsight> {
    const riskLevel = this.calculateRiskLevel(summary);
    const positionText = this.describePricePosition(summary);

    return {
      provider: "local",
      text: [
        `Cenário de estudo para ${summary.symbol} em ${summary.timeframe}.`,
        `A comparação usa as médias fixas de 20, 93 e 230 períodos.`,
        `O último fechamento está ${positionText}.`
      ].join(" "),
      riskLevel,
      disclaimer: DISCLAIMER
    };
  }

  private calculateRiskLevel(summary: TechnicalSummary): RiskLevel {
    const { ma20, ma93, ma230 } = summary.movingAverages;
    const spread = Math.abs(ma20 - ma230) / Math.max(summary.lastPrice, 1);

    if (summary.trend === "neutral" || spread > 0.04) {
      return "high";
    }

    if (Math.abs(ma20 - ma93) / Math.max(summary.lastPrice, 1) > 0.015) {
      return "medium";
    }

    return "low";
  }

  private describePricePosition(summary: TechnicalSummary): string {
    const positions = [
      summary.pricePosition.aboveMa20,
      summary.pricePosition.aboveMa93,
      summary.pricePosition.aboveMa230
    ];
    const aboveCount = positions.filter(Boolean).length;

    if (aboveCount === 3) {
      return "acima das três médias";
    }

    if (aboveCount === 0) {
      return "no máximo no nível da menor média";
    }

    return "entre as médias";
  }
}
