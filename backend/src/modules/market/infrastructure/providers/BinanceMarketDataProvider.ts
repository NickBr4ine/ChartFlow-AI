import axios from "axios";
import { z } from "zod";
import type { Candle } from "../../domain/entities/Market";
import type { IMarketDataProvider } from "../../domain/ports/IMarketDataProvider";

const price = z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number).pipe(z.number().positive());
const candle = z.tuple([
  z.number().int().positive(), price, price, price, price,
  z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number).pipe(z.number().nonnegative())
]).rest(z.unknown());

export class BinanceMarketDataProvider implements IMarketDataProvider {
  async fetchCandles(symbol: string, interval: string, limit: number): Promise<readonly Candle[]> {
    const response = await axios.get<unknown>("https://api.binance.com/api/v3/klines", {
      params: { symbol, interval, limit },
      timeout: 8000,
      maxRedirects: 0,
      maxContentLength: 1024 * 1024
    });

    return z.array(candle).length(limit).parse(response.data).map((row, index, all) => {
      const [timestamp, open, high, low, close, volume] = row;
      if (high < Math.max(open, close) || low > Math.min(open, close) ||
          (index > 0 && timestamp - all[index - 1][0] < 1000)) {
        throw new Error("Inconsistent source data");
      }
      return { timestamp, open, high, low, close, volume };
    });
  }
}
