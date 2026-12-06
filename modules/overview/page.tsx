"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePortfolio } from "@/modules/portfolio/components/portfolio-provider";
import { useSession } from "@/components/wallet/session-context";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { env } from "@/lib/env";
import { MOCK_SAVED_30D } from "@/modules/overview/constants/overview";
import { AssetTable, type AssetLine } from "@/modules/overview/components/asset-table";
import { QuickActions } from "@/modules/overview/components/quick-actions";
import { RecentActivity } from "@/modules/overview/components/recent-activity";
import { SavedCard } from "@/modules/overview/components/saved-card";
import { ValueHero } from "@/modules/overview/components/value-hero";

/** The `/` screen: value and chart, shortcuts, holdings against target, rebalance prompt, savings and recent history. */
export default function OverviewScreen() {
  const { balances, target, activities, priceOf, totalUsd } = usePortfolio();
  const { ready, address, signIn } = useSession();
  const now = useMemo(() => Date.now(), []);

  const lines: AssetLine[] = useMemo(
    () =>
      Object.entries(balances)
        .filter(([, amount]) => amount > 0)
        .map(([symbol, amount]) => ({ symbol, amount, price: priceOf(symbol), value: amount * priceOf(symbol), target: target[symbol] ?? 0 }))
        .sort((a, b) => Number(a.symbol === "USDC") - Number(b.symbol === "USDC") || b.value - a.value),
    [balances, target, priceOf],
  );

  if (!ready || !address) {
    return (
      <Card className="mx-auto my-10 max-w-130">
        <EmptyState icon="wallet" title="Connect a wallet" action={<button type="button" onClick={signIn} disabled={!ready} className={buttonClass({ variant: "primary" })}>{ready ? "Connect wallet" : "Loading…"}</button>}>
          Sign in to see your portfolio, your target and your history.
        </EmptyState>
      </Card>
    );
  }

  if (!env.mock || lines.length === 0) {
    return (
      <Card className="mx-auto my-10 max-w-130">
        <EmptyState
          icon="portfolio"
          title={env.mock ? "Your portfolio is empty" : "Portfolio is waiting for the API"}
          action={
            env.mock ? (
              <Link href="/markets" className={buttonClass({})}>
                Browse markets
              </Link>
            ) : undefined
          }
        >
          {env.mock ? "Deposit USDC, then swap it for tokenized stocks like NVDAx or TSLAx. Matching in Circles starts with your first swap." : "Balances and history come from RPC and the SAMA API, which are not connected to this build yet. Set NEXT_PUBLIC_MOCK=1 to explore the screen with fixtures."}
        </EmptyState>
      </Card>
    );
  }

  const extraSwaps = activities.filter((a) => a.kind === "swap" && !a.failed && !/^a[1-8]$/.test(a.id));
  const saved = MOCK_SAVED_30D.usd + extraSwaps.reduce((s, a) => s + (a.kind === "swap" ? a.savedUsd : 0), 0);

  return (
    <div className="mx-auto grid w-full max-w-350 grid-cols-[minmax(0,1fr)_380px] gap-x-10 pt-5 narrow:grid-cols-1">
      <ValueHero total={totalUsd} now={now} />
      <div className="self-center narrow:mt-6">
        <QuickActions />
      </div>
      <hr className="col-span-full my-5 border-0 border-t border-bd" />
      <AssetTable lines={lines} total={totalUsd} />
      <div className="narrow:mt-6">
        <SavedCard usd={saved} trades={MOCK_SAVED_30D.trades + extraSwaps.length} matchedPct={MOCK_SAVED_30D.matchedPct} />
        <RecentActivity activities={activities} now={now} />
      </div>
    </div>
  );
}
