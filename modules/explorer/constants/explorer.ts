import type { IconName } from "@/components/icons/icon";
import type { TxFilter, TxKind } from "../types/explorer";

export const KIND_LABEL: Record<TxKind, string> = { circle: "Circle match", ring: "Ring match", jupiter: "Jupiter fill" };
export const KIND_ICON: Record<TxKind, IconName> = { circle: "merge", ring: "refresh", jupiter: "route" };

export const TX_FILTERS: Array<{ value: TxFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "circle", label: "Circle matches" },
  { value: "ring", label: "Rings" },
  { value: "jupiter", label: "Jupiter" },
  { value: "failed", label: "Failed" },
];

/** Minutes of history the fixture ledger starts with. */
export const HISTORY_MINUTES = 40;
/** Milliseconds between new fixture orders while an Explorer screen is open. */
export const TICK_MS = 2600;
/** Rows shown in a long list. */
export const PAGE_SIZE = 50;
/** Transactions counted before the fixture history, so totals look like a running network. */
export const TX_BASE = 1_282_730;
export const WALLET_BASE = 48_213;
