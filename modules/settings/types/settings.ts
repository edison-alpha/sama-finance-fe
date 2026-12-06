/** What the mock matching engine does with the next order. "random" is the weighted default. */
export type DemoOutcome = "random" | "full" | "partial" | "none" | "failed";

export type Slippage = "0.1" | "0.5" | "1.0" | "auto";
export type TrackMode = "button" | "full";
export type Currency = "USD" | "IDR" | "EUR";

/** Everything the Settings drawer edits. Theme is kept by the theme provider. */
export type Settings = {
  slip: Slippage;
  /** Minutes an order waits in rounds before the rest goes to Jupiter. */
  wait: 1 | 3 | 5;
  track: TrackMode;
  jup: boolean;
  nSwap: boolean;
  nPartial: boolean;
  nRebal: boolean;
  nAgent: boolean;
  nPrice: boolean;
  cur: Currency;
  hide: boolean;
  demo: DemoOutcome;
  empty: boolean;
  privacy: boolean;
};

export type ToggleKey = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];
