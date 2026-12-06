import { hash, series } from "@/lib/mock/random";

export type ChartRange = "1H" | "1D" | "1W" | "1M";
export const CHART_RANGES: ChartRange[] = ["1H", "1D", "1W", "1M"];

const SHAPE: Record<ChartRange, { points: number; volatility: number; word: string; drift: number }> = {
  "1H": { points: 40, volatility: 0.004, word: "past hour", drift: 0.15 },
  "1D": { points: 60, volatility: 0.012, word: "today", drift: 1 },
  "1W": { points: 70, volatility: 0.03, word: "this week", drift: 2.2 },
  "1M": { points: 80, volatility: 0.05, word: "this month", drift: 3.5 },
};

/** Fixture price history for "1 A priced in B". Live mode reads CoinGecko OHLC through `GET /v1/markets/{symbol}`. */
export function mockPairSeries(a: string, b: string, range: ChartRange, end: number, changeA: number, changeB: number) {
  const shape = SHAPE[range];
  const data = series(hash(a + b + range), shape.points, end, (changeA - changeB) * shape.drift, shape.volatility);
  const changePct = (data[data.length - 1]! / data[0]! - 1) * 100;
  return { data, changePct, word: shape.word };
}
