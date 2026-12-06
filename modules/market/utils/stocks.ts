import { hash, rng, series } from "@/lib/mock/random";
import { ASSETS } from "../constants/assets";
import { STOCK_RANGES } from "../constants/market";
import type { MarketTab, Stock, StockRange } from "../types/market";

/** A seven-day walk that ends where the 24h change says it should. */
function sparkline(symbol: string, change: number): number[] {
  const r = rng(hash(symbol));
  const n = 32;
  const walk = [0];
  for (let i = 1; i < n; i++) walk.push(walk[i - 1]! + (r() - 0.5));
  const drift = walk[n - 1]! - walk[0]!;
  return walk.map((x, i) => x - walk[0]! - (drift * i) / (n - 1) + ((change / 2) * i) / (n - 1));
}

/** Every stock the app lists (USDC is a cash leg, not a stock). */
export const STOCKS: Stock[] = ASSETS.filter((a) => a.symbol !== "USDC").map((a) => ({ ...a, spark: sparkline(a.symbol, a.change24h) }));

export const STOCK_BY_SYMBOL: Record<string, Stock> = Object.fromEntries(STOCKS.map((s) => [s.symbol, s]));

/** Search, tab filter and sort. `held` is the value each stock holds in the wallet, in USD. */
export function filterStocks(stocks: Stock[], opts: { query: string; tab: MarketTab; held: (symbol: string) => number }): Stock[] {
  const q = opts.query.trim().toLowerCase();
  let list = stocks.filter((s) => !q || s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q));
  switch (opts.tab) {
    case "traded":
      return list.sort((a, b) => b.volume24h - a.volume24h);
    case "gain":
      return list.filter((s) => s.change24h > 0).sort((a, b) => b.change24h - a.change24h);
    case "lose":
      return list.filter((s) => s.change24h < 0).sort((a, b) => a.change24h - b.change24h);
    case "matched":
      return list.sort((a, b) => b.matched24h - a.matched24h);
    case "yours":
      list = list.filter((s) => opts.held(s.symbol) > 0);
      return list.sort((a, b) => opts.held(b.symbol) - opts.held(a.symbol));
  }
}

/** Fixture price history for one stock. Live mode reads CoinGecko through `GET /v1/markets/{symbol}`. */
export function stockSeries(stock: Stock, range: StockRange) {
  const shape = STOCK_RANGES[range];
  const changePct = stock.change24h * shape.scale + shape.offset * (range === "1D" ? 0 : 1);
  return { data: series(hash(stock.symbol + range), shape.points, stock.price, changePct, shape.volatility), changePct };
}
