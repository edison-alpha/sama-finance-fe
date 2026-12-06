"use client";

import { useSession } from "@/components/wallet/session-context";
import { Ago } from "../components/badges";
import { CopyButton } from "../components/copy-button";
import { ExplorerHeader, StatStrip } from "../components/explorer-header";
import { TxTable } from "../components/tx-table";
import { PAGE_SIZE } from "../constants/explorer";
import { useFills } from "../hooks/useExplorer";
import { usdc } from "../utils/format";

/** The `/explorer/address/[address]` screen: a wallet's orders and totals. */
export default function AddressPage({ address }: { address: string }) {
  const { address: mine } = useSession();
  const q = useFills({ address, limit: PAGE_SIZE });
  const txs = q.data?.items ?? [];
  const volume = txs.filter((t) => t.wallet === address).reduce((s, t) => s + t.usd, 0);
  const me = mine === address;

  return (
    <div className="mx-auto w-full max-w-300">
      <ExplorerHeader
        crumb="Wallet"
        title={me ? "Your wallet" : "Wallet"}
        sub={
          <>
            <span className="break-all font-mono text-[13px]">{address}</span>
            <CopyButton value={address} label="wallet address" />
          </>
        }
      />
      <StatStrip items={[["Transactions", q.data?.total ?? 0], ["Value", usdc(volume)], ["Rounds", new Set(txs.map((t) => t.round)).size], ["Last active", txs[0] ? <Ago ts={txs[0].ts} /> : "–"]]} />
      <h2 className="mb-3 text-lg font-semibold">Transactions</h2>
      <TxTable txs={txs} empty={me ? "Your swaps show up here as soon as one settles." : "No settled transactions from this wallet yet."} />
    </div>
  );
}
