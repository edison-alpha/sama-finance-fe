"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { MatchRun, Result } from "@/modules/match/types/match";
import { ASSET_BY_SYMBOL, MOCK_BALANCES } from "@/modules/market/constants/assets";
import { mockActivities } from "@/modules/portfolio/constants/mock-activities";
import { env } from "@/lib/env";
import { DEFAULT_TARGET, type Activity, type Balances, type Target } from "@/modules/portfolio/types/portfolio";

type PortfolioApi = {
  balances: Balances;
  activities: Activity[];
  target: Target;
  setTarget: (t: Target) => void;
  balanceOf: (symbol: string) => number;
  /** Reference price in USD. */
  priceOf: (symbol: string) => number;
  /** Books a finished order: moves balances and adds the history line. */
  settle: (result: Result) => void;
  /** Books a deposit, withdrawal or send: moves the balance and adds the history line. */
  book: (entry: { kind: "deposit" | "withdraw"; symbol: string; amount: number; address: string }) => void;
  /** Total value of everything held, in USD. */
  totalUsd: number;
};

const PortfolioContext = createContext<PortfolioApi | null>(null);

export const priceOf = (symbol: string): number => ASSET_BY_SYMBOL[symbol]?.price ?? 0;

/**
 * Balances, history and target of the signed-in wallet. In mock mode these are the demo fixtures and change when an
 * order settles. Live mode will read them from RPC and the API, so it starts empty rather than invented.
 */
export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [balances, setBalances] = useState<Balances>(() => (env.mock ? { ...MOCK_BALANCES } : {}));
  const [activities, setActivities] = useState<Activity[]>(() => (env.mock ? mockActivities(Date.now()) : []));
  const [target, setTarget] = useState<Target>(DEFAULT_TARGET);

  const settle = useCallback((result: Result) => {
    const now = Date.now();
    if (result.kind === "swap") {
      const failed = result.outcome === "failed";
      if (!failed) {
        setBalances((b) => ({
          ...b,
          [result.from]: Math.max(0, (b[result.from] ?? 0) - result.spent),
          [result.to]: (b[result.to] ?? 0) + result.received,
        }));
      }
      setActivities((a) => [
        {
          id: `a${now}`,
          kind: "swap",
          ts: now,
          from: [result.from, result.spent || result.amount],
          to: [result.to, result.received],
          matchedPct: result.matchedPct,
          circleId: result.circleId,
          circleName: result.circleName,
          savedUsd: result.savedUsd,
          failed,
          returned: !failed && result.returnedUnits > 0,
        },
        ...a,
      ]);
      return;
    }
    if (result.outcome !== "failed") {
      setBalances((b) => {
        const next = { ...b };
        for (const [symbol, delta] of Object.entries(result.deltas)) next[symbol] = Math.max(0, (next[symbol] ?? 0) + delta);
        return next;
      });
    }
    setActivities((a) => [{ id: `a${now}`, kind: "rebalance", ts: now, trades: result.legs.length, usd: result.total, matchedPct: result.matchedPct, savedUsd: result.savedUsd, failed: result.outcome === "failed" }, ...a]);
  }, []);

  const book = useCallback((entry: { kind: "deposit" | "withdraw"; symbol: string; amount: number; address: string }) => {
    const now = Date.now();
    const sign = entry.kind === "deposit" ? 1 : -1;
    setBalances((b) => ({ ...b, [entry.symbol]: Math.max(0, (b[entry.symbol] ?? 0) + sign * entry.amount) }));
    setActivities((a) => [{ id: `a${now}`, ts: now, ...entry }, ...a]);
  }, []);

  const value = useMemo<PortfolioApi>(() => {
    const totalUsd = Object.entries(balances).reduce((s, [sym, amt]) => s + amt * priceOf(sym), 0);
    return { balances, activities, target, setTarget, balanceOf: (s) => balances[s] ?? 0, priceOf, settle, book, totalUsd };
  }, [balances, activities, target, settle, book]);

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioApi {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used inside <PortfolioProvider>");
  return ctx;
}

export type { MatchRun };
