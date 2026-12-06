"use client";

import { useMemo, useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { Card } from "@/components/ui/card";
import { Caption } from "@/components/ui/list-row";
import { StatGrid, type Stat } from "@/components/ui/stat-grid";
import { env } from "@/lib/env";
import { clockTime, compactAmount, money, waitText } from "@/lib/format";
import { CHART_RANGES, mockPairSeries, type ChartRange } from "@/modules/market/utils/chart";
import { tokenLabel } from "@/modules/swap/utils/quote";
import type { Asset, PairStats } from "@/modules/swap/types/swap";
import { cx } from "@/utils/cx";

type Props = { from: Asset; to: Asset; pair: PairStats; now: number };

/** Price of the pair, a range switch, the chart, and four headline figures for the pair's Circle. */
export function PricePanel({ from, to, pair, now }: Props) {
  const [range, setRange] = useState<ChartRange>("1D");
  const rate = from.price / to.price;
  const chart = useMemo(() => mockPairSeries(from.symbol, to.symbol, range, rate, from.change24h, to.change24h), [from, to, range, rate]);
  const up = chart.changePct >= 0;
  const stats: Stat[] = [
    { label: "Matched 24h", value: money(pair.matched24h, 0) },
    { label: "Swaps matched", value: String(pair.swapsMatched) },
    { label: "Average saved", value: `${pair.avgSavedPct.toFixed(2)}%`, good: true },
    { label: "Typical wait", value: waitText(pair.waitSeconds) },
  ];

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Caption>Price</Caption>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <b className="text-[clamp(22px,2.4vw,27px)] font-semibold tracking-tight whitespace-nowrap tabular-nums">
              1 {tokenLabel(from.symbol)} = {compactAmount(rate)} {tokenLabel(to.symbol)}
            </b>
            <span className={cx("text-[13px] font-medium whitespace-nowrap", up ? "text-pos" : "text-neg")}>
              {up ? "+" : ""}
              {chart.changePct.toFixed(2)}% {chart.word}
            </span>
          </div>
        </div>
        <div className="flex gap-1" role="radiogroup" aria-label="Chart range">
          {CHART_RANGES.map((r) => (
            <button key={r} type="button" role="radio" aria-checked={r === range} onClick={() => setRange(r)} className="rounded-lg px-2.5 py-1.25 text-xs font-medium text-t3 transition aria-checked:bg-s2 aria-checked:text-t1">
              {r}
            </button>
          ))}
        </div>
      </div>
      <div className="relative mt-3.5 mb-4 h-37.5">
        <LineChart data={chart.data} color={up ? "var(--match)" : "var(--neg)"} baseline format={(v) => `1 ${tokenLabel(from.symbol)} = ${compactAmount(v)} ${tokenLabel(to.symbol)}`} label={`${tokenLabel(from.symbol)} priced in ${tokenLabel(to.symbol)}`} />
      </div>
      <StatGrid stats={stats} />
      <div className="mt-3.5 text-[11.5px] text-t3">
        {env.mock ? "Mock reference price" : "Reference price from CoinGecko"} · {clockTime(now)}
      </div>
    </Card>
  );
}
