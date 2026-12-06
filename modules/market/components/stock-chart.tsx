"use client";

import { useMemo, useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { Card } from "@/components/ui/card";
import { ResponsiveSegmented } from "@/components/ui/sheet-select";
import { pct, price } from "@/lib/format";
import { cx } from "@/utils/cx";
import { STOCK_RANGE_KEYS } from "../constants/market";
import type { Stock, StockRange } from "../types/market";
import { stockSeries } from "../utils/stocks";

/** Price, the change over the chosen range and the chart. */
export function StockChart({ stock }: { stock: Stock }) {
  const [range, setRange] = useState<StockRange>("1D");
  const { data, changePct } = useMemo(() => stockSeries(stock, range), [stock, range]);
  const up = changePct >= 0;
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-4xl leading-none font-semibold tracking-tight tabular-nums">{price(stock.price)}</div>
          <div className={cx("mt-2 text-sm font-semibold tabular-nums", up ? "text-pos" : "text-neg")}>{range === "1D" ? `${pct(stock.change24h)} today` : pct(changePct)}</div>
        </div>
        <ResponsiveSegmented label="Range" value={range} onChange={setRange} options={STOCK_RANGE_KEYS.map((r) => ({ value: r, label: r }))} />
      </div>
      <div className="relative mt-4 h-70 max-[600px]:h-52">
        <LineChart data={data} color={up ? "var(--pos)" : "var(--neg)"} format={price} label={`${stock.name} price`} />
      </div>
    </Card>
  );
}
