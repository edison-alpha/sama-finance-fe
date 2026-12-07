"use client";

import { Card } from "@/components/ui/card";
import { Caption } from "@/components/ui/list-row";
import { StatGrid, type Stat } from "@/components/ui/stat-grid";
import { clockTime, compactAmount, money } from "@/lib/format";
import { HistoryChart, RangeSwitch } from "@/modules/charts/components/history-chart";
import { useRange } from "@/modules/charts/hooks/useRange";
import { ratioSeries } from "@/modules/charts/utils/series";
import { useFetchChart } from "@/modules/indexer/hooks/useIndexer";
import type { IdxCircleDetail } from "@/modules/indexer/types/indexer";
import { tokenLabel } from "@/modules/swap/utils/quote";
import type { Asset } from "@/modules/swap/types/swap";

type Props = { from: Asset; to: Asset; circle: IdxCircleDetail | null | undefined; now: number };

/** Rate of the pair, its history from the prices SAMA recorded each round, and the real figures of the pair's Circle. */
export function PricePanel({ from, to, circle, now }: Props) {
  const rate = from.price / to.price;
  const [range, setRange] = useRange();
  const chart = useFetchChart([from.symbol, to.symbol], range);
  const series = chart.data?.series ?? {};
  const points = ratioSeries(series, from.symbol, to.symbol);
  const stats: Stat[] = [
    { label: "Matched 24h", value: money(circle?.volume_24h_usd ?? 0, 0) },
    { label: "Matched all time", value: money(circle?.volume_usd ?? 0, 0) },
    { label: "Rings settled", value: String(circle?.rings ?? 0) },
    { label: "Wallets", value: String(circle?.people ?? 0) },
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
          </div>
        </div>
        <RangeSwitch range={range} onRange={setRange} />
      </div>
      <HistoryChart bare loading={chart.isLoading} className="mt-3.5 mb-4" points={points} range={range} onRange={setRange} format={compactAmount} label={`${from.symbol} in ${to.symbol}`} empty={chart.isPending ? "Loading the price history…" : "CoinGecko has no price history for this pair yet."} note={chart.data?.thin?.length ? "Thinly traded right now: this shows the latest prices available, not a full range." : undefined} />
      <StatGrid stats={stats} />
      <div className="mt-3.5 text-[11.5px] text-t3">Reference price from CoinGecko · history from CoinGecko · {clockTime(now)}</div>
    </Card>
  );
}
