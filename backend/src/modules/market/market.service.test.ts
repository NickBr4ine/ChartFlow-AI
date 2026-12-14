import { MarketService } from "./market.service";
import { MarketAnalysisQuerySchema } from "./interface/http/schemas/MarketAnalysisSchema";
import { BinanceMarketDataProvider } from "./infrastructure/providers/BinanceMarketDataProvider";
import { OpenAIInsightProvider } from "./infrastructure/providers/OpenAIInsightProvider";

const original = process.env;

beforeEach(() => {
  process.env = { ...original };
  delete process.env.MARKET_SOURCE;
  delete process.env.INSIGHT_SOURCE;
  delete process.env.OPENAI_API_KEY;
});

afterEach(() => {
  process.env = original;
  jest.restoreAllMocks();
});

test("local defaults are reproducible even if a key exists in the environment", async () => {
  process.env.OPENAI_API_KEY = "unused";
  const market = jest.spyOn(BinanceMarketDataProvider.prototype, "fetchCandles").mockRejectedValue(new Error());
  const insight = jest.spyOn(OpenAIInsightProvider.prototype, "generateInsight").mockRejectedValue(new Error());
  const service = new MarketService();
  const first = await service.getAnalysis("BTCUSDT", "4h", 300, [10]);
  const second = await service.getAnalysis("BTCUSDT", "4h", 300, [10]);
  expect(first.source).toBe("simulated");
  expect(first.aiInsight.provider).toBe("local");
  expect(first.candles).toEqual(second.candles);
  expect(first.candles[1].timestamp - first.candles[0].timestamp).toBe(14400000);
  expect(market).not.toHaveBeenCalled();
  expect(insight).not.toHaveBeenCalled();
});

test("an unavailable external source must not silently switch to simulated prices", async () => {
  process.env.MARKET_SOURCE = "binance";
  jest.spyOn(BinanceMarketDataProvider.prototype, "fetchCandles").mockRejectedValue(new Error("offline"));
  await expect(new MarketService().getAnalysis("BTCUSDT", "1m", 300, [20])).rejects.toThrow("offline");
});

test("rejects malformed or excessive moving average periods", () => {
  const query = { symbol: "BTCUSDT", timeframe: "4h", limit: "300" };
  for (const maPeriods of ["20,abc", "2,3,4,5,6,7,8", "301", "0", "2.5", "1e2"]) {
    expect(MarketAnalysisQuerySchema.safeParse({ ...query, maPeriods }).success).toBe(false);
  }
  expect(MarketAnalysisQuerySchema.parse({ ...query, maPeriods: "93,20,20" }).maPeriods).toEqual([20, 93]);
});
