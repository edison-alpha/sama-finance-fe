"use client";

import { Card } from "@/components/ui/card";
import { pct, price } from "@/lib/format";
import { cx } from "@/utils/cx";
import { HistoryChart, RangeSwitch } from "@/modules/charts/components/history-chart";
import { useRange } from "@/modules/charts/hooks/useRange";
import { usdSeries } from "@/modules/charts/utils/series";
import { useFetchChart } from "@/modules/indexer/hooks/useIndexer";
import type { Stock } from "../types/market";

/** Price, 24h change and price history from CoinGecko. */
export function StockChart({ stock }: { stock: Stock }) {
  const up = stock.change24h >= 0;
  const [range, setRange] = useRange();
  const chart = useFetchChart([stock.symbol], range);
  const series = chart.data?.series ?? {};
  const points = usdSeries(series, stock.symbol);
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-4xl leading-none font-semibold tracking-tight tabular-nums">{price(stock.price)}</div>
          <div className={cx("mt-2 text-sm font-semibold tabular-nums", up ? "text-pos" : "text-neg")}>{pct(stock.change24h)} today</div>
        </div>
        <RangeSwitch range={range} onRange={setRange} />
      </div>
      <HistoryChart bare loading={chart.isLoading} className="mt-4" points={points} range={range} onRange={setRange} format={price} label={`${stock.symbol} price`} empty={chart.isPending ? "Loading the price history…" : "CoinGecko has no price history for this token yet."} note={chart.data?.thin?.length ? "Thinly traded right now: this shows the latest prices available, not a full range." : undefined} />
      <p className="mt-3 text-[11.5px] text-t3">{stock.symbol === "SOL" ? "Chart: CoinGecko market price of SOL." : "Chart: CoinGecko market price of this xStock. SAMA settles at this reference price on Solana."}</p>
    </Card>
  );
}
