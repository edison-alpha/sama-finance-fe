"use client";

import { usePortfolio } from "@/modules/portfolio/components/portfolio-provider";
import { ASSETS, ASSET_BY_SYMBOL } from "@/modules/market/constants/assets";
import { mockPairStats, mockRecentMatches, OPENING_SOON, type OpeningCircle, type RecentMatch } from "@/modules/market/constants/pairs";
import { env } from "@/lib/env";
import type { Asset, PairStats } from "@/modules/swap/types/swap";

/** Everything the swap screen reads from outside. One seam, so swapping fixtures for the API touches only this file. */
export type MarketData = {
  assets: Asset[];
  bySymbol: Record<string, Asset>;
  balance: (symbol: string) => number;
  pairStats: (a: string, b: string) => PairStats;
  recentMatches: (a: string, b: string, now: number) => RecentMatch[];
  openingSoon: OpeningCircle[];
};

const MOCK: Omit<MarketData, "balance"> = {
  assets: ASSETS,
  bySymbol: ASSET_BY_SYMBOL,
  pairStats: mockPairStats,
  recentMatches: (a, b, now) => mockRecentMatches(a, b, (s) => ASSET_BY_SYMBOL[s]?.price ?? 0, now),
  openingSoon: OPENING_SOON,
};

/** `null` means the API is not connected yet: the screen shows an honest empty state instead of invented numbers. */
export function useMarketData(): MarketData | null {
  const { balanceOf } = usePortfolio();
  return env.mock ? { ...MOCK, balance: balanceOf } : null;
}
