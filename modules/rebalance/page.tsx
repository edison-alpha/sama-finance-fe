"use client";

import { useMemo, useState } from "react";
import { useOpeningSoon } from "@/modules/circles/hooks/useOpeningSoon";
import { OpeningSoon } from "@/modules/circles/components/opening-soon";
import { JobCta, useJob } from "@/modules/match/components/job-cta";
import { usePortfolio } from "@/modules/portfolio/components/portfolio-provider";
import { Cta, Note } from "@/modules/trade/components/cta";
import { PaneTabs } from "@/modules/trade/components/pane-tabs";
import { InfoColumn, OrderPane, TradeGrid } from "@/modules/trade/components/trade-layout";
import { Card } from "@/components/ui/card";
import { Collapse } from "@/components/ui/collapse";
import { DetailRow, DetailsToggle } from "@/components/ui/detail-row";
import { EmptyState } from "@/components/ui/empty-state";
import { useSession } from "@/components/wallet/session-context";
import { clockTime, money } from "@/lib/format";
import { useLocalFlag } from "@/lib/hooks/use-local-flag";
import { env } from "@/lib/env";
import { relativeTime } from "@/lib/format-time";
import { noPairStats } from "@/modules/market/constants/pairs";
import { buildPlan, driftRows, rebalanceInfo, totalDrift } from "@/modules/portfolio/utils/plan";
import { BATCH_MINUTES } from "@/modules/swap/constants/swap";
import { CirclesJoined } from "@/modules/rebalance/components/circles-joined";
import { MixPanel } from "@/modules/rebalance/components/mix-panel";
import { TradesList } from "@/modules/rebalance/components/trades-list";
import { AdvisorCard } from "@/modules/rebalance/components/advisor-card";
import { useMarketRead } from "@/modules/rebalance/hooks/useMarketRead";
import { ABS_BAND_PTS, REL_BAND } from "@/modules/portfolio/utils/rebalance-engine";
import { describeTxError } from "@/lib/tx-error";
import { useToast } from "@/components/shell/toast-provider";
import { Spinner } from "@/components/ui/spinner";
import { signingStore, useSigning } from "@/modules/match/utils/signing";
import { useAssets } from "@/modules/assets/components/assets-provider";
import { useMatch } from "@/modules/match/components/match-provider";
import { submitRebalance } from "@/modules/rebalance/utils/submit-rebalance";

/** The `/rebalance` screen: how the mix compares with the target on the left, the trades to fix it on the right. */
export default function RebalanceScreen() {
  const opening = useOpeningSoon();
  const { balances, target, setTarget, activities, priceOf } = usePortfolio();
  const { ready, address, signIn, signAndSend } = useSession();
  const toast = useToast();
  const match = useMatch();
  const { bySymbol } = useAssets();
  const job = useJob("rebalance");
  const [editing, setEditing] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { mine: signing, other: otherSigning, status } = useSigning("rebalance");
  const [liveHidden, setLiveHidden] = useLocalFlag("swapLiveHidden");
  const now = useMemo(() => Date.now(), []);

  const rows = useMemo(() => driftRows(balances, target, priceOf), [balances, target, priceOf]);
  const plan = useMemo(() => buildPlan(rows, priceOf), [rows, priceOf]);
  const info = useMemo(() => rebalanceInfo(plan, noPairStats), [plan]);
  const untracked = useMemo(
    () => Object.entries(balances).filter(([symbol]) => !(symbol in target)).map(([symbol, amount]) => ({ symbol, usd: amount * priceOf(symbol) })).filter((u) => u.usd >= 1),
    [balances, target, priceOf],
  );
  const { market, loading: marketLoading } = useMarketRead(rows, priceOf);
  const advisorInput = useMemo(() => ({ rows, plan, target, untracked, market }), [rows, plan, target, untracked, market]);
  const sum = rows.reduce((s, r) => s + r.target, 0);
  const sumOk = sum === 100;
  const hasTrades = plan.trades.length > 0 && sumOk;
  const connected = ready && !!address;
  const last = activities.find((a) => a.kind === "rebalance" && !a.failed);

/** Signs every sealed order in turn. The button shows where it is; there is no second screen. */
  async function sign() {
    if (signingStore.get() || !address) return;
    signingStore.set({ kind: "rebalance", status: "Confirm in your wallet…" });
    try {
      const placed = await submitRebalance(plan, { address, signAndSend, bySymbol, onStatus: (text) => signingStore.set({ kind: "rebalance", status: text }) }, priceOf);
      match.start({ kind: "rebalance", trades: plan.trades, total: plan.total, minAfter: plan.minAfter, prices: Object.fromEntries(plan.trades.map((t) => [t.symbol, priceOf(t.symbol)])) }, { placed });
    } catch (e) {
      toast.show(describeTxError(e), { error: true });
    } finally {
      signingStore.set(null);
    }
  }

  const step = (symbol: string, delta: number) => setTarget({ ...target, [symbol]: Math.min(100, Math.max(0, (Number(target[symbol]) || 0) + delta)) });

  let cta: React.ReactNode;
  let note: React.ReactNode;
  if (!connected) {
    cta = (
      <Cta disabled={!ready} onClick={signIn}>
        {ready ? "Connect wallet" : "Loading…"}
      </Cta>
    );
    note = "Connect a Solana wallet to rebalance.";
  } else if (!sumOk) {
    cta = <Cta tone="off" disabled>{`Targets add up to ${sum}%`}</Cta>;
    note = "Raise or lower a stock until the targets add up to 100%.";
  } else if (!plan.trades.length) {
    cta = <Cta tone="off" disabled>You&apos;re on target</Cta>;
    note = "Change your target to rebalance again.";
  } else {
    cta = (
      <Cta id="rebalance-cta" tone={signing ? "busy" : "primary"} disabled={signing || otherSigning} aria-busy={signing} onClick={sign}>
        {signing ? (
          <>
            <Spinner />
            {status || "Working…"}
          </>
        ) : (
          "Rebalance"
        )}
      </Cta>
    );
    note = `${plan.band.breached ? "" : "You are inside your band, so rebalancing now is optional. "}${plan.orders.length} sealed order${plan.orders.length === 1 ? "" : "s"}, one signature each. Unmatched parts swap via Jupiter, never below the minimum.`;
  }

  return (
    <TradeGrid solo={liveHidden}>
      {!liveHidden && (
        <InfoColumn>
          <MixPanel rows={rows} off={totalDrift(rows)} info={info} hasTrades={hasTrades} breached={plan.band.breached} lastRebalanced={last ? relativeTime(last.ts, now) : "Never"} now={now} onEditTarget={() => setEditing(true)} />
          <div className="mt-4 grid grid-cols-2 gap-4 max-[600px]:grid-cols-1">
            <CirclesJoined pairs={info.pairs} />
            <OpeningSoon circles={opening} />
          </div>
        </InfoColumn>
      )}
      <OrderPane>
        <PaneTabs current="rebalance" columnHidden={liveHidden} onToggleColumn={() => setLiveHidden(!liveHidden)} />
        <TradesList editing={editing} disabled={!!job || signing} rows={rows} plan={plan} target={target} sum={sum} onToggleEdit={() => setEditing((e) => !e)} onStep={step} />
        <div className="flex items-center justify-between gap-2.5 px-1.5 pt-4 pb-1.5 text-sm font-medium">
          <span>{hasTrades ? `${plan.trades.length} trades · ${money(info.traded)} to trade` : sumOk ? "Nothing to trade" : "Targets need to add up to 100%"}</span>
          <DetailsToggle open={detailsOpen} onToggle={() => setDetailsOpen((o) => !o)} />
        </div>
        <Collapse open={detailsOpen}>
          <DetailRow label="Minimum value after">{hasTrades ? money(plan.minAfter) : "–"}</DetailRow>
          <DetailRow label="Rebalance band">{`±${ABS_BAND_PTS} pts or ${REL_BAND * 100}% of target`}</DetailRow>
          <DetailRow label="Sealed orders">{hasTrades ? String(plan.orders.length) : "–"}</DetailRow>
          <DetailRow label="Any rest routes via">Jupiter</DetailRow>
          <DetailRow label="SAMA fee">None</DetailRow>
          <DetailRow label="Longest wait">{BATCH_MINUTES} min</DetailRow>
          <DetailRow label="Reference price">CoinGecko · {clockTime(now)}</DetailRow>
        </Collapse>
        {job ? (
          <JobCta job={job} />
        ) : (
          <>
            {cta}
            <Note>{note}</Note>
          </>
        )}
        {sumOk && connected && <div className="mt-4"><AdvisorCard compact input={advisorInput} marketLoading={marketLoading} onApplyTarget={setTarget} onReview={() => document.getElementById("rebalance-cta")?.scrollIntoView({ behavior: "smooth", block: "center" })} /></div>}
      </OrderPane>
    </TradeGrid>
  );
}

