"use client";

import type { IconName } from "@/components/icons/icon";
import { Icon } from "@/components/icons/icon";
import { Card } from "@/components/ui/card";
import { money } from "@/lib/format";
import { CIRCLES } from "@/modules/circles/constants/circles";
import { OPENING_SOON } from "@/modules/market/constants/pairs";
import { PRICE_GUARD_PCT } from "@/modules/swap/constants/swap";
import { TX_BASE, WALLET_BASE } from "../constants/explorer";
import { useLedger } from "../utils/ledger";
import { usdc } from "../utils/format";
import { Ago } from "./badges";
import type { ReactNode } from "react";

function StatCard({ icon, label, value, note, rows }: { icon: IconName; label: string; value: ReactNode; note?: ReactNode; rows: Array<[string, ReactNode]> }) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-s2 text-t2">
          <Icon name={icon} size={20} />
        </span>
        <div className="flex flex-col leading-tight">
          <small className="text-xs text-t3">{label}</small>
          <span className="flex items-baseline gap-2">
            <b className="text-xl font-semibold tabular-nums">{value}</b>
            {note && <span className="text-xs text-t2">{note}</span>}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        {rows.map(([a, b]) => (
          <div key={a} className="flex flex-col leading-tight">
            <small className="text-xs text-t3">{a}</small>
            <b className="text-sm font-semibold tabular-nums">{b}</b>
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Four cards of network figures: transactions, the latest round, matched volume and Circles. */
export function NetworkStats() {
  const ledger = useLedger();
  const round = ledger.rounds[0];
  const perMinute = ledger.txs.filter((t) => Date.now() - t.ts < 60_000).length;
  const people = CIRCLES.reduce((s, c) => s + c.people, 0);
  const share = 0.64;
  const gap = ledger.rounds.length > 1 ? (ledger.rounds[0]!.ts - ledger.rounds[Math.min(9, ledger.rounds.length - 1)]!.ts) / Math.min(9, ledger.rounds.length - 1) / 1000 : 6;
  const dur = ledger.rounds.slice(0, 10).reduce((s, r) => s + r.duration, 0) / Math.max(1, Math.min(10, ledger.rounds.length));

  return (
    <div className="grid grid-cols-4 gap-4 max-[1100px]:grid-cols-2 max-[600px]:grid-cols-1">
      <StatCard icon="swap" label="Total transactions" value={(TX_BASE + ledger.tx24).toLocaleString("en-US")} note={`+${ledger.tx24.toLocaleString("en-US")} today`} rows={[["Orders per minute", perMinute], ["Wallets", (WALLET_BASE + Math.floor(ledger.tx24 / 9)).toLocaleString("en-US")], ["New wallets, 24h", 612], ["Circles", CIRCLES.length]]} />
      <StatCard icon="blocks" label="Latest round" value={round ? `#${round.n.toLocaleString("en-US")}` : "–"} note={round && <Ago ts={round.ts} />} rows={[["Between rounds (demo)", `${gap.toFixed(1)} s`], ["Settles in", `${dur.toFixed(1)} s`], ["Orders in it", round?.txIds.length ?? 0], ["Price guard", `${PRICE_GUARD_PCT.toFixed(1)}%`]]} />
      <StatCard icon="merge" label="Matched in 24 hours" value={usdc(ledger.volume24)} note="+12% from yesterday" rows={[["Matched in Circles", `${Math.round(share * 100)}%`], ["Sent to Jupiter", usdc((ledger.volume24 * (1 - share)) / share)], ["Saved vs Jupiter", money(ledger.saved24, 0)], ["Average saved", `${((ledger.saved24 / ledger.volume24) * 100).toFixed(2)}%`]]} />
      <StatCard icon="circles" label="Active Circles" value={CIRCLES.length} note={`+${OPENING_SOON.length} soon`} rows={[["People waiting", people], ["Ring Circles", CIRCLES.filter((c) => c.ring).length], ["Opening soon", OPENING_SOON.length], ["Swaps matched, 24h", CIRCLES.reduce((s, c) => s + c.swaps, 0).toLocaleString("en-US")]]} />
    </div>
  );
}
