/** circle = matched two ways, ring = matched across three stocks, jupiter = no match, routed out. */
export type TxKind = "circle" | "ring" | "jupiter";
export type TxFilter = "all" | TxKind | "failed";

export type Tx = {
  /** Base58 signature. */
  id: string;
  ts: number;
  circleId: string | null;
  kind: TxKind;
  /** Symbol sold and symbol received. */
  a: string;
  b: string;
  /** Middle symbol of a ring. */
  third: string | null;
  qty: number;
  usd: number;
  out: number;
  savedUsd: number;
  feeUsd: number;
  wallet: string;
  counterparties: string[];
  failed: boolean;
  /** Round that settled it, or null while it waits. */
  round: number | null;
  mine: boolean;
};

export type Round = {
  n: number;
  ts: number;
  slot: number;
  signature: string;
  txIds: string[];
  volumeUsd: number;
  savedUsd: number;
  circleIds: string[];
  /** Seconds the settlement took. */
  duration: number;
};

export type SearchHit = { type: "Round" | "Transaction" | "Token" | "Circle" | "Wallet"; title: string; detail: string; href: string; symbols?: string[]; mono?: boolean };
