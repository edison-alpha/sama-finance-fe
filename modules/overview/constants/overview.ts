import { hash, series } from "@/lib/mock/random";

export type OverviewRange = "1H" | "1D" | "1W" | "1M" | "1Y" | "All";
export const OVERVIEW_RANGES: OverviewRange[] = ["1H", "1D", "1W", "1M", "1Y", "All"];

const SHAPE: Record<OverviewRange, { points: number; volatility: number; changePct: number; word: string }> = {
  "1H": { points: 40, volatility: 0.003, changePct: 0.18, word: "past hour" },
  "1D": { points: 64, volatility: 0.006, changePct: 1, word: "today" },
  "1W": { points: 56, volatility: 0.018, changePct: 2.4, word: "this week" },
  "1M": { points: 60, volatility: 0.04, changePct: 6.8, word: "this month" },
  "1Y": { points: 73, volatility: 0.09, changePct: 38.5, word: "this year" },
  All: { points: 80, volatility: 0.12, changePct: 61.2, word: "all time" },
};

/** Fixture portfolio history ending at `total`. Live mode reads it from `GET /v1/portfolio/history`. */
export function mockPortfolioSeries(range: OverviewRange, total: number) {
  const s = SHAPE[range];
  const data = series(hash(`pf${range}`), s.points, total, s.changePct, s.volatility);
  return { data, changePct: s.changePct, change: total - total / (1 + s.changePct / 100), word: s.word };
}

/** Fixture of what SAMA saved over the past 30 days, before any order made in this session. */
export const MOCK_SAVED_30D = { usd: 18.42, trades: 9, matchedPct: 71 };
