import type { Asset } from "@/modules/swap/types/swap";

/** A tokenized stock with its last seven days for the sparkline. */
export type Stock = Asset & { spark: number[] };

export type MarketTab = "traded" | "gain" | "lose" | "matched" | "yours";
export type MarketView = "list" | "cards";
export type StockRange = "1D" | "1W" | "1M" | "1Y";
