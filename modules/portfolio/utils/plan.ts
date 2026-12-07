import type { Trade } from "@/modules/match/types/match";
import { FEE_RATE } from "@/modules/swap/utils/quote";
import type { PairStats } from "@/modules/swap/types/swap";
import type { Balances, Target } from "@/modules/portfolio/types/portfolio";

export type DriftRow = {
  symbol: string;
  /** Value held, in USD. */
  value: number;
  /** Share of the tracked mix now, in percent. */
  current: number;
  target: number;
  /** Target minus current: positive means under target. */
  diff: number;
};

/** A change under this many percentage points is not worth a trade. */
const MIN_DIFF = 1;

export function driftRows(balances: Balances, target: Target, priceOf: (s: string) => number): DriftRow[] {
  // Only the assets in the target are rebalanced; add or remove one on the Target screen to change what is tracked.
  const symbols = Object.keys(target);
  const values = symbols.map((s) => (balances[s] ?? 0) * priceOf(s));
  const total = values.reduce((a, b) => a + b, 0) || 1;
  return symbols.map((symbol, i) => {
    const current = (values[i]! / total) * 100;
    const t = Number(target[symbol]) || 0;
    return { symbol, value: values[i]!, current, target: t, diff: t - current };
  });
}

/** How far the whole mix is from the target, in percent (half the sum of the gaps). */
export const totalDrift = (rows: DriftRow[]): number => rows.reduce((s, r) => s + Math.abs(r.diff), 0) / 2;

export type PlanTrade = Trade & { circleName: string; circleId: string | null };

export type RebalancePlan = {
  trades: PlanTrade[];
  /** Larger of the sell side and the buy side, in USD. */
  total: number;
  /** Lowest portfolio value the program accepts after the trades. */
  minAfter: number;
  portfolioUsd: number;
};

const circleOf = (a: string, b: string) => ({ circleName: `${a} · ${b}`, circleId: [a, b].sort().join("-").toLowerCase() });

/** The trades that bring the mix back to target: sell what is over, buy what is under. USDC is the cash leg. */
export function buildPlan(rows: DriftRow[], priceOf: (s: string) => number): RebalancePlan {
  const portfolioUsd = rows.reduce((s, r) => s + r.value, 0);
  const trades: PlanTrade[] = rows
    .filter((r) => Math.abs(r.diff) >= MIN_DIFF && r.symbol !== "USDC")
    .map((r) => {
      const usd = (Math.abs(r.diff) * portfolioUsd) / 100;
      const side = r.diff < 0 ? ("sell" as const) : ("buy" as const);
      return { side, symbol: r.symbol, units: usd / priceOf(r.symbol), usd, ...circleOf(r.symbol, "USDC") };
    })
    .sort((a, b) => (a.side === b.side ? b.usd - a.usd : a.side === "sell" ? -1 : 1));
  const sells = trades.filter((t) => t.side === "sell").reduce((s, t) => s + t.usd, 0);
  const buys = trades.filter((t) => t.side === "buy").reduce((s, t) => s + t.usd, 0);
  const total = Math.max(sells, buys);
  return { trades, total, minAfter: portfolioUsd - total * 0.0125, portfolioUsd };
}

const MATCH_BAND: Record<PairStats["status"], [number, number]> = { busy: [0.6, 0.8], steady: [0.4, 0.6], quiet: [0.15, 0.35], none: [0, 0.2] };

export type PairLeg = { a: string; b: string; usd: number; stats: PairStats; low: number; high: number };

export type RebalanceInfo = {
  /** Sells paired with buys, each pair being one Circle the trades join. */
  pairs: PairLeg[];
  traded: number;
  /** Likely share matched in SAMA, in whole percents. */
  low: number;
  high: number;
  mid: number;
  people: number;
  circles: number;
  waitSeconds: number;
  feeUsd: number;
  savedUsd: number;
};

/** Pairs the biggest sell with the biggest buy, and so on, then estimates how much of it will match. */
export function rebalanceInfo(plan: RebalancePlan, statsOf: (a: string, b: string) => PairStats): RebalanceInfo {
  const sells = plan.trades.filter((t) => t.side === "sell").map((t) => ({ symbol: t.symbol, left: t.usd })).sort((a, b) => b.left - a.left);
  const buys = plan.trades.filter((t) => t.side === "buy").map((t) => ({ symbol: t.symbol, left: t.usd })).sort((a, b) => b.left - a.left);
  const pairs: PairLeg[] = [];
  let i = 0;
  let j = 0;
  while (i < sells.length && j < buys.length) {
    const m = Math.min(sells[i]!.left, buys[j]!.left);
    if (m >= 1) pairs.push({ a: sells[i]!.symbol, b: buys[j]!.symbol, usd: m, stats: statsOf(sells[i]!.symbol, buys[j]!.symbol), low: 0, high: 0 });
    sells[i]!.left -= m;
    buys[j]!.left -= m;
    if (sells[i]!.left < 1) i++;
    if (buys[j]!.left < 1) j++;
  }

  const traded = plan.trades.filter((t) => t.side === "sell").reduce((s, t) => s + t.usd, 0);
  let low = 0;
  let high = 0;
  let people = 0;
  let wait = 0;
  let savedPct = 0;
  const seen = new Set<string>();
  for (const p of pairs) {
    const weight = traded ? p.usd / traded : 0;
    const cap = Math.min(1, (p.stats.matched24h * 0.06) / p.usd);
    const [lo, hi] = MATCH_BAND[p.stats.status];
    low += lo * cap * weight;
    high += hi * cap * weight;
    savedPct += p.stats.avgSavedPct * weight;
    wait = Math.max(wait, p.stats.waitSeconds);
    const key = [p.a, p.b].sort().join("|");
    if (!seen.has(key)) {
      seen.add(key);
      if (p.stats.status !== "none") people += p.stats.people;
    }
    p.low = Math.round(lo * cap * 20) * 5;
    p.high = Math.max(p.low + 5, Math.round(hi * cap * 20) * 5);
  }
  low = Math.round(low * 20) * 5;
  high = Math.max(low + 5, Math.round(high * 20) * 5);
  const mid = (low + high) / 200;
  return { pairs, traded, low, high, mid, people, circles: seen.size, waitSeconds: wait, feeUsd: traded * FEE_RATE, savedUsd: traded * mid * (savedPct / 100 + 0.0012) };
}

/** Preset targets offered on the Target screen. */
export const TARGET_PRESETS: Array<{ label: string; target: Target }> = [
  { label: "SAMA suggested", target: { NVDAX: 30, TSLAX: 15, AAPLX: 25, MSFTX: 20, USDC: 10 } },
  { label: "Stocks only 40/30/30", target: { NVDAX: 40, AAPLX: 30, TSLAX: 30, MSFTX: 0, USDC: 0 } },
  { label: "Equal", target: { NVDAX: 20, AAPLX: 20, TSLAX: 20, MSFTX: 20, USDC: 20 } },
];
