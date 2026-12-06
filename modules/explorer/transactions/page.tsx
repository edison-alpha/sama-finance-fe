"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons/icon";
import { TokenLogo } from "@/components/token/token-logo";
import { ResponsiveSegmented } from "@/components/ui/sheet-select";
import { tokenLabel } from "@/modules/swap/utils/quote";
import { ExplorerHeader, LiveDot } from "../components/explorer-header";
import { ExplorerSearch } from "../components/explorer-search";
import { TxTable } from "../components/tx-table";
import { PAGE_SIZE, TX_FILTERS } from "../constants/explorer";
import type { TxFilter } from "../types/explorer";
import { useLedger } from "../utils/ledger";

/** The `/explorer/txs` screen: every order, newest first, filtered by type and optionally by token. */
export default function TransactionsPage({ token }: { token?: string }) {
  const ledger = useLedger();
  const [filter, setFilter] = useState<TxFilter>("all");

  const list = ledger.txs.filter((t) => (filter === "all" || (filter === "failed" ? t.failed : !t.failed && t.kind === filter)) && (!token || t.a === token || t.b === token || t.third === token));

  return (
    <div className="mx-auto w-full max-w-300">
      <ExplorerHeader crumb="Transactions" title="Transactions" sub="Every order that went through SAMA, newest first." right={<LiveDot />} />
      <div className="mb-4">
        <ExplorerSearch />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <ResponsiveSegmented label="Type" value={filter} onChange={setFilter} options={TX_FILTERS} className="max-w-full overflow-x-auto" />
        {token && (
          <Link href="/explorer/txs" className="inline-flex h-9 items-center gap-2 rounded-full bg-s2 pr-3 pl-2 text-[13px] font-medium hover:bg-hov">
            <TokenLogo symbol={token} size={20} />
            {tokenLabel(token)}
            <Icon name="close" size={14} />
          </Link>
        )}
        <span className="ml-auto text-[13px] text-t3">{list.length} recent</span>
      </div>
      <TxTable txs={list.slice(0, PAGE_SIZE)} />
    </div>
  );
}
