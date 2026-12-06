import type { IdxActivity } from "@/modules/indexer/types/indexer";

/** CoinGecko price history per symbol: [timestamp ms, USD price]. */
export type Series = Record<string, Array<[number, number]>>;
export type Point = { ts: number; v: number };
export const RANGES = [{ value: "1", label: "24h" }, { value: "7", label: "7d" }, { value: "30", label: "30d" }] as const;
export type RangeDays = (typeof RANGES)[number]["value"];

/** Price at each moment of a sorted series: walks forward, so a whole pass is linear. */
function cursor(points: Array<[number, number]> | undefined): (t: number) => number | null {
  let i = 0;
  return (t) => {
    if (!points?.length) return null;
    while (i + 1 < points.length && points[i + 1]![0] <= t) i++;
    return points[i]![1];
  };
}

/** USD price of one token over the range. */
export function usdSeries(series: Series, symbol: string): Point[] {
  return (series[symbol] ?? []).map(([ts, v]) => ({ ts, v }));
}

/** Rate of `a` in `b` over the range, from both tokens' real market prices. */
export function ratioSeries(series: Series, a: string, b: string): Point[] {
  const pb = cursor(series[b]);
  const out: Point[] = [];
  for (const [ts, x] of series[a] ?? []) { const y = pb(ts); if (y && y > 0) out.push({ ts, v: x / y }); }
  return out;
}

/**
 * Value of the wallet over the range: what it holds now (read from the chain), minus the SAMA swaps made after each
 * moment (from the indexer), at CoinGecko's price at that moment. Transfers and faucet claims are not undone.
 */
export function portfolioSeries(series: Series, balances: Record<string, number>, legs: IdxActivity[]): Point[] {
  const syms = Object.keys(series).filter((s) => (balances[s] ?? 0) > 0 || legs.some((l) => l.sell_symbol === s || l.buy_symbol === s));
  const grid = (series[syms.slice().sort((x, y) => (series[y]?.length ?? 0) - (series[x]?.length ?? 0))[0]!] ?? []).map(([t]) => t);
  const price = Object.fromEntries(syms.map((s) => [s, cursor(series[s])]));
  return grid.map((ts) => {
    let total = 0;
    for (const s of syms) {
      let held = balances[s] ?? 0;
      for (const l of legs) {
        if (l.ts <= ts) continue;
        if (l.buy_symbol === s) held -= l.receive_ui;
        if (l.sell_symbol === s) held += l.give_ui;
      }
      const p = price[s]!(ts);
      if (p != null && held > 0) total += held * p;
    }
    return { ts, v: total };
  });
}
