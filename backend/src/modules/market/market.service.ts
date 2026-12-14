import { Injectable } from "@nestjs/common";
import type { MarketAnalysis } from "./domain/entities/Market";
import { GetMarketAnalysisUseCase } from "./application/use-cases/GetMarketAnalysisUseCase";
import { BinanceMarketDataProvider } from "./infrastructure/providers/BinanceMarketDataProvider";
import { FakeAIInsightProvider } from "./infrastructure/providers/FakeAIInsightProvider";
import { FakeMarketDataProvider } from "./infrastructure/providers/FakeMarketDataProvider";
import { OpenAIInsightProvider } from "./infrastructure/providers/OpenAIInsightProvider";

@Injectable()
export class MarketService {
  private readonly source = process.env.MARKET_SOURCE === "binance" ? "binance" : "simulated";
  private readonly useCase = new GetMarketAnalysisUseCase(
    this.source === "binance" ? new BinanceMarketDataProvider() : new FakeMarketDataProvider(),
    process.env.INSIGHT_SOURCE === "openai" && process.env.OPENAI_API_KEY
      ? new OpenAIInsightProvider({ apiKey: process.env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL })
      : new FakeAIInsightProvider()
  );

  async getAnalysis(
    symbol: string,
    timeframe: string,
    limit: number,
    movingAveragePeriods: readonly number[]
  ): Promise<MarketAnalysis> {
    const analysis = await this.useCase.execute(symbol, timeframe, limit, movingAveragePeriods);
    return { ...analysis, source: this.source };
  }
}
