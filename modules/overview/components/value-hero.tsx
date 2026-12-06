"use client";

import { useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { Icon } from "@/components/icons/icon";
import { ResponsiveSegmented } from "@/components/ui/sheet-select";
import { clockTime, money } from "@/lib/format";
import { mockPortfolioSeries, OVERVIEW_RANGES, type OverviewRange } from "@/modules/overview/constants/overview";
import { setSetting, useMasked, useSettings } from "@/modules/settings/utils/settings";
import { cx } from "@/utils/cx";

/** Eye button that hides or shows every balance (the same switch as Settings > Hide balances). */
function EyeToggle() {
  const { hide } = useSettings();
  return (
    <button type="button" onClick={() => setSetting("hide", !hide)} aria-pressed={hide} aria-label={hide ? "Show balances" : "Hide balances"} className="grid size-8 place-items-center rounded-full text-t2 transition hover:bg-hov hover:text-t1 active:scale-90">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
        <path fill="currentColor" d="M9.75 12a2.25 2.25 0 1 1 4.5 0a2.25 2.25 0 0 1-4.5 0Z" />
        <path fill="currentColor" fillRule="evenodd" d="M2 12c0 1.64.425 2.191 1.275 3.296C4.972 17.5 7.818 20 12 20s7.028-2.5 8.725-4.704C21.575 14.192 22 13.639 22 12c0-1.64-.425-2.191-1.275-3.296C19.028 6.5 16.182 4 12 4S4.972 6.5 3.275 8.704C2.425 9.81 2 10.361 2 12Zm10-3.75a3.75 3.75 0 1 0 0 7.5a3.75 3.75 0 0 0 0-7.5Z" clipRule="evenodd" />
        {hide && <path stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" d="M4.5 19.5L19.5 4.5" />}
      </svg>
    </button>
  );
}

/** Portfolio value, the change over the chosen range and the chart. */
export function ValueHero({ total, now }: { total: number; now: number }) {
  const [range, setRange] = useState<OverviewRange>("1D");
  const { data, change, changePct, word } = mockPortfolioSeries(range, total);
  const mask = useMasked();
  const text = money(total);
  const dot = text.lastIndexOf(".");
  const hidden = mask(text) !== text;

  return (
    <section className="phone:relative phone:flex phone:flex-col phone:items-center phone:text-center">
      <div className="flex items-center gap-1 text-sm text-t2 phone:h-9 phone:justify-center">
        Portfolio value
        <EyeToggle />
      </div>
      <div className="mt-1.5 text-[clamp(36px,4.4vw,48px)] leading-[1.15] font-bold tracking-tight tabular-nums max-[600px]:text-4xl">
        {hidden ? mask(text) : text.slice(0, dot)}
        {!hidden && <span className="text-t3">{text.slice(dot)}</span>}
      </div>
      <div className={cx("mt-1 inline-flex items-center justify-center gap-1 text-sm font-medium tabular-nums", change >= 0 ? "text-pos" : "text-neg")}>
        <Icon name="chev-down" size={14} className={change >= 0 ? "rotate-180" : ""} />
        {mask(money(Math.abs(change)))} ({Math.abs(changePct).toFixed(1)}%) {word}
      </div>
      <div className="relative mt-5.5 h-53 max-[640px]:h-45 phone:mt-4 phone:h-56 phone:w-[calc(100%+2rem)] phone:max-w-none phone:[mask-image:linear-gradient(to_bottom,black_78%,transparent)]">
        <LineChart data={data} color={change >= 0 ? "var(--pos)" : "var(--neg)"} format={(v) => mask(money(v, 0))} label="Portfolio value" />
      </div>
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 phone:absolute phone:top-0 phone:right-0 phone:mt-0">
        <ResponsiveSegmented label="Range" value={range} onChange={setRange} options={OVERVIEW_RANGES.map((r) => ({ value: r, label: r }))} />
        <span className="text-xs text-t3 phone:hidden">Prices from CoinGecko (mock) · {clockTime(now)}</span>
      </div>
    </section>
  );
}
