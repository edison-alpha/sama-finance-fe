import { getDemoOutcome } from "@/modules/settings/utils/settings";
import { JUPITER_COST, MATCH_BONUS, MATCH_SAVING, T_FIND, T_MATCH, T_SETTLE } from "@/modules/match/constants/match";
import type { Landing, Leg, MatchRun, MatchSpec, Outcome, Phase, RebalanceResult, Result, RunState, SwapResult, Trade } from "@/modules/match/types/match";
import { clamp } from "@/lib/clamp";
import { rng } from "@/lib/mock/random";

/**
 * Mock matching engine. It scripts what a batch round looks like over time (finding a Circle, people landing,
 * the Jupiter fill) and settles it into balances. Live mode replaces this with order status from the API; the
 * screens only read `stateAt` and `settle`, so they do not change.
 */


const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const wallet = (r: () => number) => {
  const p = (n: number) => Array.from({ length: n }, () => B58[Math.floor(r() * 58)]).join("");
  return `${p(4)}…${p(4)}`;
};

/** Weighted like the demo's "random" mode: mostly partial, sometimes a clean sweep, a miss or a guard stop. */
export function pickOutcome(retry = false): Outcome {
  // Settings can force one outcome for demos; a retry after a failure still gets a chance to match.
  const forced = getDemoOutcome();
  if (forced !== "random") return retry && forced === "failed" ? "partial" : forced;
  const roll = Math.random();
  if (retry) return roll < 0.7 ? "partial" : "full";
  return roll < 0.58 ? "partial" : roll < 0.8 ? "full" : roll < 0.92 ? "none" : "failed";
}

export function createRun(spec: MatchSpec, outcome: Outcome, opts: { jupiter?: boolean; waitMinutes?: number; round?: number } = {}): MatchRun {
  const r = rng(Math.floor(Math.random() * 1e9) + 1);
  const swap = spec.kind === "swap";
  const base: Trade[] = swap
    ? [{ side: "sell", symbol: spec.from, units: spec.amount, usd: spec.amount * spec.rate * spec.priceTo, circleName: spec.circleName, circleId: spec.circleId }]
    : spec.trades;
  const people = Array.from({ length: 4 }, () => wallet(r));
  let lastLanding = 0;

  const legs: Leg[] = base.map((t, i) => {
    const share = outcome === "full" ? 1 : outcome === "none" ? 0 : outcome === "failed" ? 0.3 + r() * 0.2 : swap ? 0.62 + r() * 0.16 : 0.45 + r() * 0.4;
    const n = share === 0 ? 0 : swap ? (outcome === "failed" ? 2 : 4) : 2 + Math.floor(r() * 2);
    const weights = Array.from({ length: n }, () => 0.5 + r());
    const sum = weights.reduce((a, b) => a + b, 0) || 1;
    const t0 = T_FIND + (swap ? 1.2 : 0.4);
    const t1 = outcome === "failed" ? T_FIND + T_MATCH * 0.55 : T_FIND + T_MATCH - (outcome === "full" ? 1.6 : 0.7);
    const landings = weights.map<Landing>((w, k) => ({
      units: (t.units * share * w) / sum,
      at: t0 + (t1 - t0) * (n === 1 ? 0.5 : k / (n - 1)) * (0.85 + r() * 0.15),
      wallet: people[k % 4]!,
      agent: k === 2 && n > 3,
      angle: -2.4 + k * 1.55 + r() * 0.3,
    }));
    landings.forEach((l) => (lastLanding = Math.max(lastLanding, l.at)));
    return { ...t, share, landings, orders: 3 + Math.floor(r() * 5), foundAt: 0.9 + i * 0.38 + r() * 0.2 };
  });

  const jupiter = opts.jupiter ?? true;
  const matchEnd = outcome === "full" ? lastLanding + 0.7 : T_FIND + T_MATCH;
  const settleFor = outcome === "full" || !jupiter ? 0.9 : T_SETTLE;
  const failAt = T_FIND + T_MATCH * 0.68;
  return {
    id: `m${Date.now()}`,
    spec,
    outcome,
    legs,
    round: opts.round ?? 482114,
    waitMinutes: opts.waitMinutes ?? 5,
    jupiter,
    startedAt: performance.now(),
    matchEnd,
    settleFor,
    failAt,
    end: outcome === "failed" ? failAt + 0.6 : matchEnd + settleFor,
    move: 1.1 + r() * 0.6,
  };
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export { easeOut };

export function phaseAt(run: MatchRun, t: number): Phase {
  if (t < T_FIND) return "find";
  if (run.outcome === "failed" && t >= run.failAt) return "failed";
  if (t < run.matchEnd) return "match";
  if (t < run.end) return "settle";
  return "done";
}

export const isFinished = (run: MatchRun, t: number): boolean => {
  const p = phaseAt(run, t);
  return p === "done" || (p === "failed" && t >= run.end);
};

function legAt(run: MatchRun, leg: Leg, t: number) {
  const matched = leg.landings.reduce((s, l) => s + l.units * easeOut(clamp((t - l.at) / 0.6)), 0);
  const rest = leg.units - leg.units * leg.share;
  const jupiter = run.outcome !== "failed" && run.jupiter && rest > 1e-9 ? rest * easeInOut(clamp((t - run.matchEnd) / run.settleFor)) : 0;
  return { matched, jupiter };
}


export function stateAt(run: MatchRun, t: number): RunState {
  const phase = phaseAt(run, t);
  const legs = run.legs.map((l) => legAt(run, l, t));
  let matched = 0;
  let jupiter = 0;
  let total = 0;
  if (run.spec.kind === "swap") {
    matched = legs[0]!.matched;
    jupiter = legs[0]!.jupiter;
    total = run.legs[0]!.units;
  } else {
    run.legs.forEach((l, i) => {
      const k = l.usd / l.units;
      matched += legs[i]!.matched * k;
      jupiter += legs[i]!.jupiter * k;
      total += l.usd;
    });
    const scale = run.spec.total / (total || 1);
    matched *= scale;
    jupiter *= scale;
    total *= scale;
  }
  const k = phase === "find" ? 0 : clamp((t - T_FIND) / T_MATCH);
  return { t, phase, matched, jupiter, total, secondsLeft: Math.max(0, run.waitMinutes * 60 * (1 - k)), legs };
}

export const elapsedSeconds = (run: MatchRun): number => (performance.now() - run.startedAt) / 1000;


/** What the wallet ends up with, so the portfolio can be updated and the result screen filled. */
export function settle(run: MatchRun): Result {
  const { spec, outcome } = run;
  if (spec.kind === "swap") {
    const leg = run.legs[0]!;
    const matched = outcome === "failed" ? 0 : leg.units * leg.share;
    const rest = spec.amount - matched;
    const onJupiter = outcome === "failed" ? 0 : run.jupiter ? rest : 0;
    const returned = outcome === "failed" ? spec.amount : run.jupiter ? 0 : rest;
    const matchedOut = matched * spec.rate * (1 + MATCH_BONUS);
    let jupiterOut = onJupiter * spec.rate * (1 - JUPITER_COST);
    if (onJupiter > 0 && matchedOut + jupiterOut < spec.minReceive) jupiterOut = spec.minReceive - matchedOut + 1e-6;
    const received = outcome === "failed" ? 0 : matchedOut + jupiterOut;
    return {
      kind: "swap",
      outcome,
      from: spec.from,
      to: spec.to,
      amount: spec.amount,
      matchedUnits: matched,
      jupiterUnits: onJupiter,
      returnedUnits: returned,
      received,
      savedUsd: matched * spec.rate * MATCH_SAVING * spec.priceTo,
      matchedPct: (matched / spec.amount) * 100,
      minReceive: spec.minReceive,
      spent: spec.amount - (outcome === "failed" ? spec.amount : returned),
      fills: leg.landings,
      circleName: spec.circleName,
      circleId: spec.circleId,
      headline: { full: "Fully matched", partial: "Partly matched", none: "No match", failed: "Swap failed" }[outcome],
    };
  }

  const deltas: Record<string, number> = {};
  let matchedUsd = 0;
  let jupiterUsd = 0;
  const legTotal = run.legs.reduce((s, l) => s + l.usd, 0) || 1;
  if (outcome !== "failed") {
    run.legs.forEach((l) => {
      const price = spec.prices[l.symbol] ?? l.usd / l.units;
      const matched = l.units * l.share;
      const onJupiter = run.jupiter ? l.units - matched : 0;
      const exec = matched + onJupiter;
      const cost = onJupiter * price * JUPITER_COST;
      matchedUsd += matched * price;
      jupiterUsd += onJupiter * price;
      if (l.side === "sell") {
        deltas[l.symbol] = (deltas[l.symbol] ?? 0) - exec;
        deltas.USDC = (deltas.USDC ?? 0) + exec * price - cost;
      } else {
        deltas[l.symbol] = (deltas[l.symbol] ?? 0) + exec;
        deltas.USDC = (deltas.USDC ?? 0) - (exec * price + cost);
      }
    });
  }
  const scale = spec.total / legTotal;
  matchedUsd *= scale;
  jupiterUsd *= scale;
  return {
    kind: "rebalance",
    outcome,
    matchedUsd,
    jupiterUsd,
    total: spec.total,
    savedUsd: matchedUsd * MATCH_SAVING,
    matchedPct: spec.total ? (matchedUsd / spec.total) * 100 : 0,
    minAfter: spec.minAfter,
    legs: run.legs,
    headline: { full: "Rebalance fully matched", partial: "Rebalance partly matched", none: "Rebalance: no match", failed: "Rebalance failed" }[outcome],
    deltas,
  };
}
