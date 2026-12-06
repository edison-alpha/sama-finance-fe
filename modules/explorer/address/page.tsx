"use client";

import { money } from "@/lib/format";
import { Ago } from "../components/badges";
import { CopyButton } from "../components/copy-button";
import { ExplorerHeader, StatStrip } from "../components/explorer-header";
import { TxTable } from "../components/tx-table";
import { PAGE_SIZE } from "../constants/explorer";
import { isMe, useLedger } from "../utils/ledger";
import { usdc } from "../utils/format";

/** The `/explorer/address/[address]` screen: a wallet's orders and totals. */
export default function AddressPage({ address }: { address: string }) {
  const ledger = useLedger();
  const txs = ledger.forWallet(address);
  const volume = txs.reduce((s, t) => s + (t.failed ? 0 : t.usd), 0);
  const saved = txs.filter((t) => t.wallet === address).reduce((s, t) => s + t.savedUsd, 0);
  const me = isMe(address);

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
      <StatStrip items={[["Transactions", txs.length], ["Value", usdc(volume)], ["Saved vs Jupiter", money(saved)], ["Last active", txs[0] ? <Ago ts={txs[0].ts} /> : "–"]]} />
      <h2 className="mb-3 text-lg font-semibold">Transactions</h2>
      <TxTable txs={txs.slice(0, PAGE_SIZE)} empty={me ? "Your swaps show up here as soon as you make one." : "No transactions from this wallet in the last 40 minutes."} />
    </div>
  );
}
