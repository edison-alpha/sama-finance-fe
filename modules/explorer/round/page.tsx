"use client";

import Link from "next/link";
import { money, shortAddress } from "@/lib/format";
import { CIRCLE_BY_ID } from "@/modules/circles/constants/circles";
import { PRICE_GUARD_PCT } from "@/modules/swap/constants/swap";
import { tokenLabel } from "@/modules/swap/utils/quote";
import { Ago } from "../components/badges";
import { CopyButton } from "../components/copy-button";
import { DetailCard } from "../components/detail-card";
import { ExplorerHeader, StatStrip } from "../components/explorer-header";
import { ExplorerSearch } from "../components/explorer-search";
import { TxTable } from "../components/tx-table";
import { useLedger } from "../utils/ledger";
import { usdc } from "../utils/format";
import type { Tx } from "../types/explorer";

/** The `/explorer/round/[n]` screen: one settled round and the orders in it. */
export default function RoundPage({ n }: { n: number }) {
  const ledger = useLedger();
  const round = ledger.roundById.get(n);

  if (!round) {
    return (
      <div className="mx-auto w-full max-w-300">
        <ExplorerHeader crumb="Round" title="Round not found" sub="This round is older than this explorer keeps." />
        <ExplorerSearch />
      </div>
    );
  }

  const txs = round.txIds.map((id) => ledger.txById.get(id)).filter((t): t is Tx => !!t);
  const link = (num: number) => (ledger.roundById.has(num) ? <Link href={`/explorer/round/${num}`} className="text-act hover:underline">#{num.toLocaleString("en-US")}</Link> : null);

  return (
    <div className="mx-auto w-full max-w-300">
      <ExplorerHeader
        crumb={`Round #${round.n.toLocaleString("en-US")}`}
        title={`Round #${round.n.toLocaleString("en-US")}`}
        sub={
          <>
            Settled {new Date(round.ts).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" })} · <Ago ts={round.ts} />
          </>
        }
        right={<span className="rounded-full bg-[color-mix(in_srgb,var(--pos)_13%,transparent)] px-2.5 py-1 text-xs font-medium text-pos">Settled</span>}
      />
      <StatStrip items={[["Transactions", txs.length], ["Value", usdc(round.volumeUsd)], ["Saved vs Jupiter", money(round.savedUsd)], ["Settled in", `${round.duration} s`]]} />
      <DetailCard
        rows={[
          { label: "Solana slot", value: <span className="tabular-nums">{round.slot.toLocaleString("en-US")}</span> },
          { label: "Settlement", value: <><span className="font-mono text-[13px]">{shortAddress(round.signature, 10, 8)}</span><CopyButton value={round.signature} label="settlement signature" /></> },
          {
            label: "Circles",
            value: round.circleIds.map((id, i) => {
              const c = CIRCLE_BY_ID[id];
              return c ? (
                <span key={id}>
                  {i > 0 && ", "}
                  <Link href={`/circles/${id}`} className="text-act hover:underline">{tokenLabel(c.a)} ↔ {tokenLabel(c.b)}</Link>
                </span>
              ) : null;
            }),
          },
          { label: "Matched by", value: <>SAMA matcher <span className="font-normal text-t3">at the reference price</span></> },
          { label: "Checked on Solana", value: `Every fill within ${PRICE_GUARD_PCT.toFixed(1)}% of the reference and at least each minimum` },
          { label: "Neighbours", value: <>{link(round.n - 1)}{link(round.n - 1) && link(round.n + 1) && " · "}{link(round.n + 1)}</> },
        ]}
      />
      <h2 className="mt-6 mb-3 text-lg font-semibold">Transactions in this round</h2>
      <TxTable txs={txs} />
    </div>
  );
}
