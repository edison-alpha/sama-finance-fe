import { hash, rng } from "@/lib/mock/random";
import { ASSET_BY_SYMBOL } from "@/modules/market/constants/assets";
import { tokenLabel } from "@/modules/swap/utils/quote";
import { money } from "@/lib/format";
import type { Circle, CircleSort, CircleTab, ClosedMatch, SealedOrder } from "../types/circles";

const price = (s: string) => ASSET_BY_SYMBOL[s]?.price ?? 1;
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export function sortCircles(list: Circle[], sort: CircleSort): Circle[] {
  const by: Record<CircleSort, (a: Circle, b: Circle) => number> = {
    matched: (a, b) => b.matchedUsd - a.matchedUsd,
    people: (a, b) => b.people - a.people,
    saved: (a, b) => b.savedPct - a.savedPct,
    latest: (a, b) => a.lastMinutes - b.lastMinutes,
  };
  return [...list].sort(by[sort]);
}

export const filterCircles = (list: Circle[], tab: CircleTab): Circle[] => (tab === "yours" ? list.filter((c) => c.mine) : list);

export const agoLong = (m: number): string => (m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`);
export const agoShort = (m: number): string => (m < 60 ? `${m} min` : `${Math.round(m / 60)} h`);

/** Bars for the Circle card: busier Circles are taller, and the newest bar is always lit. */
export function activityBars(c: Circle): Array<{ height: number; on: boolean }> {
  const r = rng(hash(`${c.a}${c.b}bars`));
  const base = c.status === "busy" ? 0.45 : c.status === "steady" ? 0.3 : 0.08;
  return Array.from({ length: 18 }, (_, i) => {
    const h = Math.max(0.08, Math.min(1, base + r() * (c.status === "quiet" ? 0.15 : 0.5) + (i > 13 ? 0.15 : 0)));
    return { height: Math.round((i === 17 ? Math.max(h, 0.7) : h) * 100), on: i === 17 };
  });
}

const wallet = (seed: number) => {
  const r = rng(seed);
  const p = (n: number) => Array.from({ length: n }, () => B58[Math.floor(r() * 58)]).join("");
  return `${p(4)}…${p(4)}`;
};

/** Fixture of who is waiting in the round, per side. Live mode reads open orders from `GET /v1/circles/{id}`. */
export function sealedOrders(c: Circle): { a: SealedOrder[]; b: SealedOrder[] } {
  const r = rng(hash(`${c.id}w`));
  const side = (token: string, n: number) => Array.from({ length: n }, (_, i) => ({ wallet: wallet(hash(c.id + token) + i * 131), seconds: 15 + Math.floor(r() * 200) }));
  return { a: side(c.a, 3), b: side(c.b, 2) };
}

/** Fixture of the last closed rounds. */
export function closedMatches(c: Circle, now: number): ClosedMatch[] {
  const r = rng(hash(`${c.id}w`));
  const rate = price(c.a) / price(c.b);
  return Array.from({ length: 3 }, (_, i) => {
    const q = c.a === "USDC" ? 50 + r() * 500 : +(0.2 + r() * 1.1).toFixed(2);
    const people = 2 + Math.floor(r() * 2);
    return {
      id: `${c.id}-${i}`,
      title: `${q.toFixed(2)} ${tokenLabel(c.a)} ↔ ${(q * rate * 1.0008).toFixed(c.b === "USDC" ? 2 : 3)} ${tokenLabel(c.b)}`,
      detail: `${people} people · saved ${money(q * price(c.a) * 0.0034)}`,
      at: now - (i * 5 + 2 + Math.floor(r() * 3)) * 60_000,
    };
  });
}

export const totals = (list: Circle[]) => ({ matched: list.reduce((s, c) => s + c.matchedUsd, 0), swaps: list.reduce((s, c) => s + c.swaps, 0) });
