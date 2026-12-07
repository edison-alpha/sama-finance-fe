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
 * How the value of what the wallet holds now moved over the range: today's balances at CoinGecko's price at each
 * moment. Swaps, sends and claims are not replayed, so it is a price chart of the current holdings (like a DEX
 * portfolio's change), never a history of deposits. When `total` (the headline value) is given, the last point is
 * pinned to it so the chart and the number agree.
 */
export function portfolioSeries(series: Series, balances: Record<string, number>, total?: number): Point[] {
  const syms = Object.keys(series).filter((s) => (balances[s] ?? 0) > 0 && series[s]?.length);
  if (!syms.length) return [];
  const longest = syms.slice().sort((x, y) => (series[y]!.length) - (series[x]!.length))[0]!;
  const grid = series[longest]!.map(([t]) => t);
  const price = Object.fromEntries(syms.map((s) => [s, cursor(series[s])]));
  const pts = grid.map((ts) => {
    let sum = 0;
    for (const s of syms) {
      const p = price[s]!(ts);
      if (p != null) sum += balances[s]! * p;
    }
    return { ts, v: sum };
  });
  if (total != null && total > 0 && pts.length) pts[pts.length - 1] = { ts: pts[pts.length - 1]!.ts, v: total };
  return pts;
}
