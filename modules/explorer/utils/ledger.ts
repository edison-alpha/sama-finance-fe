"use client";

import { useSyncExternalStore } from "react";
import { rng } from "@/lib/mock/random";
import { CIRCLES } from "@/modules/circles/constants/circles";
import { ASSET_BY_SYMBOL } from "@/modules/market/constants/assets";
import { FEE_RATE } from "@/modules/swap/utils/quote";
import { HISTORY_MINUTES, TICK_MS } from "../constants/explorer";
import type { Round, Tx } from "../types/explorer";

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const b58 = (r: () => number, n: number) => Array.from({ length: n }, () => B58[Math.floor(r() * 58)]).join("");
const price = (s: string) => ASSET_BY_SYMBOL[s]?.price ?? 1;

const wr = rng(9071);
const POOL = Array.from({ length: 46 }, () => b58(wr, 44));
/** The demo wallet's address, so "your" transactions can be told apart. */
export const ME_ADDRESS = `7xKp${b58(wr, 36)}3fQe`;

const TOTAL_MATCHED = CIRCLES.reduce((s, c) => s + c.matchedUsd, 0);

function pickCircle(r: () => number) {
  let x = r() * TOTAL_MATCHED;
  for (const c of CIRCLES) {
    x -= c.matchedUsd;
    if (x <= 0) return c;
  }
  return CIRCLES[0]!;
}

function makeTx(r: () => number, ts: number): Tx {
  const c = pickCircle(r);
  const roll = r();
  const kind: Tx["kind"] = c.ring && roll < 0.3 ? "ring" : roll < 0.12 ? "jupiter" : "circle";
  const flip = r() < 0.5;
  const [a, b] = flip ? [c.b, c.a] : [c.a, c.b];
  const qty = a === "USDC" ? +(40 + r() * 900).toFixed(2) : +(0.05 + r() * 2.8).toFixed(3);
  const usd = qty * price(a);
  const wallet = POOL[Math.floor(r() * 46)]!;
  const failed = r() < 0.03;
  const saved = kind === "jupiter" ? 0 : usd * (0.0025 + r() * 0.002);
  const out = failed ? 0 : (usd * (1 - FEE_RATE) * (kind === "jupiter" ? 0.9964 : 1.0008)) / price(b);
  const count = kind === "jupiter" ? 0 : kind === "ring" ? 2 : 1 + Math.floor(r() * 3);
  const counterparties = Array.from({ length: count }, () => POOL[Math.floor(r() * 46)]!).filter((w) => w !== wallet);
  const third = kind === "ring" ? (c.ring?.find((t) => t !== a && t !== b) ?? null) : null;
  return { id: b58(r, 88), ts, circleId: kind === "jupiter" ? null : c.id, kind, a, b, third, qty, usd, out, savedUsd: failed ? 0 : saved, feeUsd: failed ? 0 : usd * FEE_RATE, wallet, counterparties, failed, round: null, mine: false };
}

/**
 * Fixture ledger of orders and rounds. It starts with forty minutes of history (seeded, so links to it keep working
 * after a reload) and, while a screen is subscribed, adds a new order every couple of seconds and closes rounds.
 * Live mode replaces it with `GET /v1/explorer/*` and the proof stream.
 */
class Ledger {
  txs: Tx[] = [];
  rounds: Round[] = [];
  txById = new Map<string, Tx>();
  roundById = new Map<number, Round>();
  private pending: Tx[] = [];
  private roundNo = 482113 - 170;
  private slot = 312448901 - 1400;
  version = 0;
  tx24 = CIRCLES.reduce((s, c) => s + c.swaps, 0);
  volume24 = TOTAL_MATCHED;
  saved24 = CIRCLES.reduce((s, c) => s + (c.matchedUsd * c.savedPct) / 100, 0);
  private listeners = new Set<() => void>();
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(now: number) {
    const r = rng(4242);
    let ts = now - HISTORY_MINUTES * 60_000;
    while (ts < now - 4000) {
      ts += (1 + r() * 2.6) * 1000;
      this.add(makeTx(r, ts), false);
      if (this.pending.length >= 3 + Math.floor(r() * 4)) this.close(ts + 1500, r);
    }
  }

  private add(tx: Tx, live: boolean) {
    this.txs.unshift(tx);
    this.txById.set(tx.id, tx);
    this.pending.push(tx);
    if (live) {
      this.tx24++;
      if (!tx.failed) {
        this.volume24 += tx.usd;
        this.saved24 += tx.savedUsd;
      }
    }
    if (this.txs.length > 400) {
      const dropped = this.txs.pop()!;
      this.txById.delete(dropped.id);
    }
  }

  private close(ts: number, r: () => number) {
    if (!this.pending.length) return;
    const n = ++this.roundNo;
    this.slot += 2 + Math.floor(r() * 4);
    const batch = this.pending.splice(0);
    const round: Round = {
      n,
      ts,
      slot: this.slot,
      signature: b58(r, 88),
      txIds: batch.map((t) => t.id),
      volumeUsd: batch.reduce((s, t) => s + (t.failed ? 0 : t.usd), 0),
      savedUsd: batch.reduce((s, t) => s + t.savedUsd, 0),
      circleIds: [...new Set(batch.flatMap((t) => (t.circleId ? [t.circleId] : [])))],
      duration: +(0.4 + r() * 0.9).toFixed(1),
    };
    for (const t of batch) t.round = n;
    this.rounds.unshift(round);
    this.roundById.set(n, round);
  }

  private tick = () => {
    if (typeof document !== "undefined" && document.hidden) return;
    const now = Date.now();
    const count = Math.random() < 0.3 ? 2 : 1;
    for (let i = 0; i < count; i++) this.add(makeTx(Math.random, now - i * 300), true);
    if (this.pending.length >= 3 + Math.floor(Math.random() * 3)) this.close(now, Math.random);
    this.version++;
    this.listeners.forEach((l) => l());
  };

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    this.timer ??= setInterval(this.tick, TICK_MS);
    return () => {
      this.listeners.delete(fn);
      if (!this.listeners.size) {
        clearInterval(this.timer);
        this.timer = undefined;
      }
    };
  };

  /** Transactions the wallet sent or took part in. */
  forWallet = (address: string): Tx[] => this.txs.filter((t) => t.wallet === address || t.counterparties.includes(address));
}

export const ledger = new Ledger(Date.now());

/** Subscribes the component to the ledger so it re-renders as orders and rounds arrive. */
export function useLedger(): Ledger {
  useSyncExternalStore(ledger.subscribe, () => ledger.version, () => 0);
  return ledger;
}

export const isMe = (address: string): boolean => address === ME_ADDRESS;
