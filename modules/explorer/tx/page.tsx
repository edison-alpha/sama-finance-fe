"use client";

import Link from "next/link";
import { TokenLogo } from "@/components/token/token-logo";
import { Card } from "@/components/ui/card";
import { compactAmount, money, tokenAmountPrecise } from "@/lib/format";
import { CIRCLE_BY_ID } from "@/modules/circles/constants/circles";
import { ASSET_BY_SYMBOL } from "@/modules/market/constants/assets";
import { PRICE_GUARD_PCT } from "@/modules/swap/constants/swap";
import { tokenLabel } from "@/modules/swap/utils/quote";
import { Ago, KindIcon, StatusBadge, WalletLink } from "../components/badges";
import { CopyButton } from "../components/copy-button";
import { DetailCard } from "../components/detail-card";
import { ExplorerHeader } from "../components/explorer-header";
import { ExplorerSearch } from "../components/explorer-search";
import { KIND_LABEL } from "../constants/explorer";
import { useLedger } from "../utils/ledger";
import { usdc } from "../utils/format";

const price = (s: string) => ASSET_BY_SYMBOL[s]?.price ?? 1;

/** The `/explorer/tx/[id]` screen: one order, who matched with whom, and what it cost. */
export default function TransactionPage({ id }: { id: string }) {
  const ledger = useLedger();
  const tx = ledger.txById.get(id);

  if (!tx) {
    return (
      <div className="mx-auto w-full max-w-300">
        <ExplorerHeader crumb="Transaction" title="Transaction not found" sub="It may be older than this explorer keeps. Search again below." />
        <ExplorerSearch />
      </div>
    );
  }

  const circle = tx.circleId ? CIRCLE_BY_ID[tx.circleId] : undefined;
  const round = tx.round ? ledger.roundById.get(tx.round) : undefined;
  const rate = price(tx.a) / price(tx.b);

  const status = tx.failed ? (
    <>
      <StatusBadge tx={tx} />
      <span className="font-normal text-t2">{tokenLabel(tx.a)} moved past the {PRICE_GUARD_PCT.toFixed(1)}% price guard. Nothing was traded.</span>
    </>
  ) : tx.round == null ? (
    <>
      <StatusBadge tx={tx} />
      <span className="font-normal text-t2">Waiting for the next round to settle</span>
    </>
  ) : (
    <>
      <StatusBadge tx={tx} />
      <span className="font-normal text-t2">
        in round{" "}
        <Link href={`/explorer/round/${tx.round}`} className="text-act hover:underline">
          #{tx.round.toLocaleString("en-US")}
        </Link>
      </span>
    </>
  );

  const legs = tx.kind === "jupiter" ? (
    <div className="flex items-center justify-between py-2.5 text-sm">
      <span>Routed through Jupiter</span>
      <span className="tabular-nums">
        {tokenAmountPrecise(tx.qty, tx.a)} {tokenLabel(tx.a)}
      </span>
    </div>
  ) : (
    tx.counterparties.map((address, i) => {
      const share = tx.counterparties.length === 1 ? 1 : i === 0 ? 0.6 : 0.4 / (tx.counterparties.length - 1);
      return (
        <div key={address} className="flex items-center justify-between py-2.5 text-sm">
          <WalletLink address={address} />
          <span className="tabular-nums">
            {tokenAmountPrecise(tx.qty * share, tx.a)} {tokenLabel(tx.a)}
          </span>
        </div>
      );
    })
  );

  return (
    <div className="mx-auto flex w-full max-w-250 flex-col gap-4">
      <ExplorerHeader
        crumb="Transaction"
        title="Transaction"
        sub={
          <>
            <span className="break-all font-mono text-[13px]">{tx.id}</span>
            <CopyButton value={tx.id} label="transaction ID" />
          </>
        }
      />
      <DetailCard
        rows={[
          { label: "Status", value: status },
          { label: "Type", value: <><KindIcon tx={tx} size={24} />{KIND_LABEL[tx.kind]}</> },
          { label: "Time", value: <>{new Date(tx.ts).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" })} · <Ago ts={tx.ts} /></> },
          round && { label: "Solana slot", value: <span className="tabular-nums">{round.slot.toLocaleString("en-US")}</span> },
          { label: "From", value: <WalletLink address={tx.wallet} />, gap: true },
          { label: "Circle", value: circle ? <Link href={`/circles/${circle.id}`} className="text-act hover:underline">{tokenLabel(circle.a)} ↔ {tokenLabel(circle.b)}</Link> : "No Circle, filled on Jupiter" },
          round && !tx.failed && tx.kind !== "jupiter" && { label: "Matched by", value: <>SAMA matcher · <Link href={`/explorer/round/${round.n}`} className="text-act hover:underline">round #{round.n.toLocaleString("en-US")}</Link></> },
          { label: "Sold", value: <><TokenLogo symbol={tx.a} size={20} /><b className="tabular-nums">{tokenAmountPrecise(tx.qty, tx.a)} {tokenLabel(tx.a)}</b><span className="font-normal text-t3">{usdc(tx.usd)}</span></> },
          { label: "Received", value: tx.failed ? "–" : <><TokenLogo symbol={tx.b} size={20} /><b className="tabular-nums">{tokenAmountPrecise(tx.out, tx.b)} {tokenLabel(tx.b)}</b></> },
          { label: "Price", value: <>{tx.a === "USDC" ? `1 ${tokenLabel(tx.b)} = ${compactAmount(1 / rate)} ${tokenLabel(tx.a)}` : `1 ${tokenLabel(tx.a)} = ${compactAmount(rate)} ${tokenLabel(tx.b)}`} <span className="font-normal text-t3">reference price</span></> },
          { label: "Saved vs Jupiter", value: tx.savedUsd ? <span className="text-pos">{money(tx.savedUsd)}</span> : "–", gap: true },
          { label: "SAMA fee", value: tx.feeUsd ? `0.10% · ${money(tx.feeUsd, tx.feeUsd < 1 ? 4 : 2)}` : "–" },
          { label: "Network fee", value: money(0.0021, 4) },
        ]}
      />
      {!tx.failed && (
        <Card>
          <h2 className="mb-1 text-lg font-semibold">{tx.kind === "jupiter" ? "Filled by" : "Matched with"}</h2>
          <div className="divide-y divide-bd">{legs}</div>
        </Card>
      )}
    </div>
  );
}
