import type { Circle, CircleStatus } from "../types/circles";

export const circleId = (a: string, b: string): string => [a, b].sort().join("-").toLowerCase();

/** [a, b, status, people, agents, matched USD, swaps, saved %, last match (min), waiting, mine: 0 no · 1 open order · 2 swapped before] */
const ROWS: Array<[string, string, CircleStatus, number, number, number, number, number, number, number, number]> = [
  ["NVDA", "USDC", "busy", 31, 3, 58900, 412, 0.33, 1, 0, 1],
  ["NVDA", "NFLX", "busy", 24, 2, 42100, 186, 0.34, 2, 0, 1],
  ["TSLA", "AAPL", "busy", 18, 2, 31800, 154, 0.29, 5, 0, 1],
  ["AAPL", "USDC", "busy", 22, 1, 27400, 201, 0.27, 3, 15, 0],
  ["TSLA", "USDC", "steady", 15, 2, 19600, 133, 0.31, 6, 11, 0],
  ["AAPL", "NVDA", "steady", 12, 1, 14700, 96, 0.3, 9, 9, 2],
  ["META", "USDC", "steady", 11, 1, 12300, 88, 0.28, 11, 8, 0],
  ["GOOGL", "USDC", "steady", 10, 0, 10900, 74, 0.26, 14, 8, 0],
  ["GOOGL", "META", "steady", 9, 1, 8400, 52, 0.32, 22, 7, 0],
  ["NFLX", "USDC", "steady", 8, 0, 7700, 61, 0.25, 18, 6, 0],
  ["TSLA", "NVDA", "quiet", 7, 1, 5900, 37, 0.35, 41, 6, 2],
  ["META", "NVDA", "quiet", 6, 0, 4200, 29, 0.3, 52, 5, 0],
  ["AAPL", "GOOGL", "quiet", 5, 0, 3100, 21, 0.28, 60, 5, 0],
  ["NFLX", "META", "quiet", 4, 0, 1800, 12, 0.31, 120, 4, 0],
];

const RINGS: Record<string, string[]> = { "nflx-nvda": ["NVDA", "NFLX", "TSLA"], "nflx-tsla": ["NFLX", "TSLA", "NVDA"] };

/** Fixture Circles from the demo. None of these figures are real activity. */
export const CIRCLES: Circle[] = ROWS.map(([a, b, status, people, agents, matchedUsd, swaps, savedPct, lastMinutes, waiting, mine]) => {
  const id = circleId(a, b);
  return { id, a, b, status, people, agents, matchedUsd, swaps, savedPct, lastMinutes, waiting, mine: mine > 0, open: mine === 1, ring: RINGS[id] };
});

export const CIRCLE_BY_ID: Record<string, Circle> = Object.fromEntries(CIRCLES.map((c) => [c.id, c]));

export const circlesWith = (symbol: string): Circle[] => CIRCLES.filter((c) => c.a === symbol || c.b === symbol);

export const circleName = (c: Pick<Circle, "a" | "b">): string => `${c.a} · ${c.b}`;
