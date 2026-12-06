"use client";

import { useMemo } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { Card } from "@/components/ui/card";
import { compactMoney } from "@/lib/format";
import { rng } from "@/lib/mock/random";

function week(seed: number, last: number, volatility: number): number[] {
  const r = rng(seed);
  const values: number[] = [];
  let x = last * (0.78 + r() * 0.1);
  for (let i = 0; i < 6; i++) {
    values.push(x);
    x *= 1 + (r() - 0.42) * volatility;
  }
  values.push(last);
  return values;
}

function Chart({ title, note, data, format }: { title: string; note: string; data: number[]; format: (v: number) => string }) {
  return (
    <Card>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <span className="text-xs text-t3">{note}</span>
      </div>
      <div className="relative h-40">
        <LineChart data={data} color="var(--match)" format={format} label={title} />
      </div>
    </Card>
  );
}

/** Seven days of matched volume and transactions. Fixture shapes; live mode reads `GET /v1/explorer/daily`. */
export function DailyCharts({ volume, txs }: { volume: number; txs: number }) {
  const volumeSeries = useMemo(() => week(11, volume, 0.18), [volume]);
  const txSeries = useMemo(() => week(12, txs, 0.14), [txs]);
  return (
    <div className="grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
      <Chart title="Daily matched volume" note="Last 7 days, USD" data={volumeSeries} format={compactMoney} />
      <Chart title="Daily transactions" note="Last 7 days" data={txSeries} format={(v) => Math.round(v).toLocaleString("en-US")} />
    </div>
  );
}
