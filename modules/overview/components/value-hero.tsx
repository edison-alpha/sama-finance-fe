"use client";

import { useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { Icon } from "@/components/icons/icon";
import { Segmented } from "@/components/ui/segmented";
import { clockTime, money } from "@/lib/format";
import { mockPortfolioSeries, OVERVIEW_RANGES, type OverviewRange } from "@/modules/overview/constants/overview";
import { cx } from "@/utils/cx";

/** Portfolio value, the change over the chosen range and the chart. */
export function ValueHero({ total, now }: { total: number; now: number }) {
  const [range, setRange] = useState<OverviewRange>("1D");
  const { data, change, changePct, word } = mockPortfolioSeries(range, total);
  const text = money(total);
  const dot = text.lastIndexOf(".");

  return (
    <section>
      <div className="text-sm text-t2">Portfolio value</div>
      <div className="mt-1.5 text-[clamp(36px,4.4vw,48px)] leading-[1.15] font-bold tracking-tight tabular-nums max-[600px]:text-4xl">
        {text.slice(0, dot)}
        <span className="text-t3">{text.slice(dot)}</span>
      </div>
      <div className={cx("mt-1 inline-flex items-center gap-1 text-sm font-medium tabular-nums", change >= 0 ? "text-pos" : "text-neg")}>
        <Icon name="chev-down" size={14} className={change >= 0 ? "rotate-180" : ""} />
        {money(Math.abs(change))} ({Math.abs(changePct).toFixed(1)}%) {word}
      </div>
      <div className="relative mt-5.5 h-53 max-[640px]:h-45">
        <LineChart data={data} color={change >= 0 ? "var(--pos)" : "var(--neg)"} format={(v) => money(v, 0)} label="Portfolio value" />
      </div>
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <Segmented label="Range" value={range} onChange={setRange} options={OVERVIEW_RANGES.map((r) => ({ value: r, label: r }))} />
        <span className="text-xs text-t3">Prices from CoinGecko (mock) · {clockTime(now)}</span>
      </div>
    </section>
  );
}
