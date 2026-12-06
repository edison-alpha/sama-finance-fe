import type { Activity } from "@/modules/portfolio/types/portfolio";

const MIN = 60_000;
const HR = 3_600_000;
const DAY = 86_400_000;

/** Fixture history from the demo, dated relative to `now` so "2 min ago" reads right on every visit. */
export function mockActivities(now: number): Activity[] {
  return [
    { id: "a1", kind: "swap", ts: now - 2 * MIN, from: ["NVDA", 2], to: ["NFLX", 0.947], matchedPct: 84, circleId: "nvda-nflx", circleName: "NVDA · NFLX", savedUsd: 3.24 },
    { id: "a2", kind: "swap", ts: now - 14 * MIN, from: ["NVDA", 0.8], to: ["NFLX", 0.946], matchedPct: 72.5, circleId: "nvda-nflx", circleName: "NVDA · NFLX", savedUsd: 2.81 },
    { id: "a3", kind: "deposit", ts: now - 5 * HR, amount: 250, address: "4hWm…Qe2s" },
    { id: "a4", kind: "rebalance", ts: now - 26 * HR, trades: 3, usd: 842.3, matchedPct: 68, savedUsd: 2.55 },
    { id: "a5", kind: "swap", ts: now - 28 * HR, from: ["TSLA", 0.5], to: ["USDC", 185.62], matchedPct: 0, circleId: null, circleName: null, savedUsd: 0 },
    { id: "a6", kind: "withdraw", ts: now - 30 * HR, amount: 100, address: "9Tqa…mB4c" },
    { id: "a7", kind: "swap", ts: now - 3 * DAY, from: ["USDC", 500], to: ["AAPL", 1.5032], matchedPct: 66, circleId: "aapl-usdc", circleName: "AAPL · USDC", savedUsd: 1.43 },
    { id: "a8", kind: "deposit", ts: now - 4 * DAY, amount: 1000, address: "4hWm…Qe2s" },
  ];
}
