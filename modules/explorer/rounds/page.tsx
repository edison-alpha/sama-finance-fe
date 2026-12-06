"use client";

import { ExplorerHeader, LiveDot } from "../components/explorer-header";
import { ExplorerSearch } from "../components/explorer-search";
import { RoundTable } from "../components/round-table";
import { PAGE_SIZE } from "../constants/explorer";
import { useLedger } from "../utils/ledger";

/** The `/explorer/rounds` screen: each round settles a batch of matched orders on Solana in one transaction. */
export default function RoundsPage() {
  const ledger = useLedger();
  return (
    <div className="mx-auto w-full max-w-300">
      <ExplorerHeader crumb="Rounds" title="Rounds" sub="Each round settles a batch of matched orders on Solana in one transaction." right={<LiveDot />} />
      <div className="mb-4">
        <ExplorerSearch />
      </div>
      <RoundTable rounds={ledger.rounds.slice(0, PAGE_SIZE)} />
    </div>
  );
}
