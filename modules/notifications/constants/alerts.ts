import type { IconName } from "@/components/icons/icon";

export type Alert = { id: string; icon: IconName; title: string; detail: string; href: string; minutesAgo: number; kind?: "nSwap" | "nPartial" | "nRebal" | "nAgent" | "nPrice" };

/** Fixture alerts from the demo. Live mode streams them from `GET /v1/notifications`. */
export const MOCK_ALERTS: Alert[] = [
  { id: "n1", kind: "nSwap", icon: "merge", title: "3 swaps matched in Circle NVDA · NFLX", detail: "Saved $4.05 vs Jupiter", href: "/circles/nflx-nvda", minutesAgo: 1 },
  { id: "n2", kind: "nAgent", icon: "refresh", title: "Round closed in NVDA · NFLX", detail: "3-stock ring matched at the reference price", href: "/circles/nflx-nvda", minutesAgo: 6 },
  { id: "n3", icon: "clock", title: "New Circle opening: TSLAx · AAPLx", detail: "18 people waiting to join · opens in 2:00", href: "/swap?from=TSLA&to=AAPL", minutesAgo: 9 },
  { id: "n4", kind: "nRebal", icon: "rebalance", title: "Your mix is 19% off target", detail: "4 trades bring it back", href: "/rebalance", minutesAgo: 48 },
];
