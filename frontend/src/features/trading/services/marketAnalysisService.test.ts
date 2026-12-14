import { fetchMarketAnalysis } from "./marketAnalysisService";
import { parsePeriods } from "../utils/movingAverages";
import { resolveCryptoPriceLine } from "../utils/cryptoPriceLines";

afterEach(() => { jest.restoreAllMocks(); });

test("local study makes no request and draws the first SMA only after a complete window", async () => {
  const fetcher = jest.spyOn(global, "fetch").mockRejectedValue(new Error("offline"));
  const data = await fetchMarketAnalysis("BTCUSDT", "4h", 300, { movingAveragePeriods: [5] });
  expect(fetcher).not.toHaveBeenCalled();
  expect(data.source).toBe("local");
  expect(data.candles).toHaveLength(300);
  expect(Number(data.candles[1].time) - Number(data.candles[0].time)).toBe(14400);
  const { points } = data.smaLines[0];
  expect(points).toHaveLength(296);
  expect(points[0].time).toBe(data.candles[4].time);
  expect(points[0].value).toBeCloseTo(data.candles.slice(0, 5).reduce((sum, c) => sum + c.close, 0) / 5, 2);
});

test("an API error cannot unexpectedly replace a study with simulated prices", async () => {
  jest.spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 401 }));
  await expect(fetchMarketAnalysis("BTCUSDT", "15m", 300, { authToken: "test" })).rejects.toThrow();
});

test("accept only complete lists of one to six periods that fit the study", () => {
  for (const input of ["", "20,", "20,abc", "1", "2.5", "301", "2,3,4,5,6,7,8"]) {
    expect(parsePeriods(input)).toBeNull();
  }
  expect(parsePeriods("300, 2, 2")).toEqual([2, 300]);
});

test("reference lines reject missing values and nonpositive results", () => {
  const rule = { id: "sample", label: "Sample", kind: "target-percent" } as const;
  expect(resolveCryptoPriceLine(rule, 100)).toBeNull();
  expect(resolveCryptoPriceLine({ ...rule, targetPercent: -100 }, 100)).toBeNull();
  expect(resolveCryptoPriceLine({ ...rule, targetPercent: 5 }, 100)?.value).toBe(105);
});
