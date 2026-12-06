import type { PairStats } from "@/modules/swap/types/swap";
import { compactAmount } from "@/lib/format";
import { hash, rng } from "@/lib/mock/random";

type Row = [status: PairStats["status"], people: number, agents: number, matched24h: number, swaps: number, savedPct: number, wait: number];

/** Fixture pair activity from the demo, keyed by the sorted pair "AAPL|NVDA" (USDC counts as itself). */
const PAIRS: Record<string, Row> = {
  "NVDA|USDC": ["busy", 31, 3, 58900, 412, 0.33, 84],
  "NFLX|NVDA": ["busy", 24, 2, 42100, 186, 0.34, 112],
  "AAPL|TSLA": ["busy", 18, 2, 31800, 154, 0.29, 96],
  "AAPL|USDC": ["steady", 22, 1, 27400, 201, 0.27, 130],
  "TSLA|USDC": ["steady", 15, 2, 19600, 133, 0.31, 150],
  "AAPL|NVDA": ["steady", 12, 1, 14700, 96, 0.3, 165],
  "META|USDC": ["steady", 11, 1, 12300, 88, 0.28, 170],
  "GOOGL|USDC": ["steady", 10, 0, 10900, 74, 0.26, 180],
  "GOOGL|META": ["steady", 9, 1, 8400, 52, 0.32, 190],
  "NFLX|USDC": ["steady", 8, 0, 7700, 61, 0.25, 205],
  "NVDA|TSLA": ["quiet", 7, 1, 5900, 37, 0.35, 240],
  "META|NVDA": ["quiet", 6, 0, 4200, 29, 0.3, 250],
  "AAPL|GOOGL": ["quiet", 5, 0, 3100, 21, 0.28, 270],
  "META|NFLX": ["quiet", 4, 0, 1800, 12, 0.31, 285],
};

export const pairKey = (a: string, b: string): string => [a, b].sort().join("|");

const NEW_PAIR: PairStats = { status: "none", people: 2, agents: 0, matched24h: 900, swapsMatched: 6, avgSavedPct: 0.22, waitSeconds: 290 };

export function mockPairStats(a: string, b: string): PairStats {
  const row = PAIRS[pairKey(a, b)];
  if (!row) return NEW_PAIR;
  const [status, people, agents, matched24h, swapsMatched, avgSavedPct, waitSeconds] = row;
  return { status, people, agents, matched24h, swapsMatched, avgSavedPct, waitSeconds };
}

export type RecentMatch = { id: string; kind: "match" | "ring"; title: string; detail: string; at: number };

/** A few recent matches for a pair, seeded by the pair so they stay put while the user looks at it. */
export function mockRecentMatches(a: string, b: string, priceOf: (s: string) => number, now: number): RecentMatch[] {
  const r = rng(hash(a + b));
  const ring = ["NVDA", "AAPL", "TSLA", "NFLX", "META", "GOOGL"].find((t) => t !== a && t !== b) ?? "NVDA";
  return Array.from({ length: 4 }, (_, i) => {
    const qty = +(0.1 + r() * 1.4).toFixed(2);
    const pa = priceOf(a);
    const units = a === "USDC" ? 40 + r() * 600 : qty;
    const people = 2 + Math.floor(r() * 3);
    const isRing = r() < 0.18;
    const out = (units * pa) / priceOf(b);
    const saved = units * pa * (isRing ? 0.004 : 0.0035);
    return {
      id: `${a}-${b}-${i}`,
      kind: isRing ? "ring" : "match",
      title: isRing ? `Ring: ${label(a)} → ${label(b)} → ${label(ring)}` : `${compactAmount(units)} ${label(a)} → ${compactAmount(out)} ${label(b)}`,
      detail: `${isRing ? people + 2 : people} people · saved $${saved.toFixed(2)}`,
      at: now - (i + 1) * (3 + Math.floor(r() * 5)) * 60_000,
    };
  });
}

const label = (t: string): string => (t === "USDC" ? "USDC" : `${t}x`);

export type OpeningCircle = { id: string; symbols: string[]; ring: boolean; waiting: number; secondsLeft: number };

export const OPENING_SOON: OpeningCircle[] = [
  { id: "tsla-aapl", symbols: ["TSLA", "AAPL"], ring: false, waiting: 18, secondsLeft: 120 },
  { id: "ring-nvda-nflx-tsla", symbols: ["NVDA", "NFLX", "TSLA"], ring: true, waiting: 5, secondsLeft: 270 },
  { id: "meta-googl", symbols: ["META", "GOOGL"], ring: false, waiting: 9, secondsLeft: 435 },
];
