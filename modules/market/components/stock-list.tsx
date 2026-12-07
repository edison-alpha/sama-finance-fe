"use client";

import Link from "next/link";
import { TokenLogo } from "@/components/token/token-logo";
import { compactMoney, price, pct } from "@/lib/format";
import { tokenLabel } from "@/modules/swap/utils/quote";
import { cx } from "@/utils/cx";
import type { MarketView, Stock } from "../types/market";
import { Spark } from "./spark";

const COLS = "grid grid-cols-[28px_minmax(0,2fr)_110px_1fr_1fr_1fr_1.4fr] items-center gap-3 max-[1100px]:grid-cols-[28px_minmax(0,2fr)_110px_1fr_1fr_1fr] max-[760px]:grid-cols-[minmax(0,1fr)_auto_74px]";
const tone = (n: number) => (n >= 0 ? "text-pos" : "text-neg");

function Table({ stocks }: { stocks: Stock[] }) {
  return (
    <div role="table" aria-label="Stocks">
      <div role="row" className={cx(COLS, "px-3 pb-2 text-xs font-medium text-t3")}>
        <span className="max-[760px]:hidden">#</span>
        <span>Stock</span>
        <span className="max-[760px]:hidden">Last 7 days</span>
        <span className="text-right">Price</span>
        <span className="text-right">24h</span>
        <span className="text-right max-[760px]:hidden">Volume</span>
        <span className="text-right max-[1100px]:hidden">Matched in SAMA</span>
      </div>
      {stocks.map((s, i) => (
        <Link key={s.symbol} role="row" href={`/markets/${s.symbol}`} className={cx(COLS, "rounded-xl border-t border-bd px-3 py-2.5 text-sm tabular-nums transition first:border-0 hover:bg-hov")}>
          <span className="text-t3 max-[760px]:hidden">{i + 1}</span>
          <span className="flex items-center gap-3">
            <TokenLogo symbol={s.symbol} size={32} />
            <span className="flex min-w-0 flex-col leading-tight">
              <b className="truncate font-semibold">{s.name}</b>
              <small className="text-xs text-t3">{tokenLabel(s.symbol)}</small>
            </span>
          </span>
          <Spark data={s.spark} up={s.change24h >= 0} className="h-7 w-24 max-[760px]:hidden" />
          <span className="text-right">{price(s.price)}</span>
          <span className={cx("text-right", tone(s.change24h))}>{pct(s.change24h)}</span>
          <span className="text-right max-[760px]:hidden">{compactMoney(s.volume24h)}</span>
          <span className="text-right max-[1100px]:hidden">
            <span className="text-match">{compactMoney(s.matched24h)}</span> <span className="text-t3">{s.volume24h > 0 ? ((s.matched24h / s.volume24h) * 100).toFixed(1) : "0.0"}%</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

function Cards({ stocks }: { stocks: Stock[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
      {stocks.map((s) => (
        <Link key={s.symbol} href={`/markets/${s.symbol}`} className="flex flex-col gap-2 rounded-2xl border border-cardbd bg-s1 p-4 transition hover:bg-s2">
          <span className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2.5">
              <TokenLogo symbol={s.symbol} size={36} />
              <span className="flex flex-col leading-tight">
                <b className="font-semibold">{tokenLabel(s.symbol)}</b>
                <small className="text-xs text-t3">{s.name}</small>
              </span>
            </span>
            <span className={cx("text-sm font-semibold tabular-nums", tone(s.change24h))}>{pct(s.change24h)}</span>
          </span>
          <Spark data={s.spark} up={s.change24h >= 0} className="h-9 w-full" />
          <span className="flex items-baseline justify-between text-sm tabular-nums">
            <b className="text-base font-semibold">{price(s.price)}</b>
            <span className="text-xs text-t3">{compactMoney(s.matched24h)} matched</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/** The stocks as a table or as cards. */
export function StockList({ stocks, view }: { stocks: Stock[]; view: MarketView }) {
  return view === "cards" ? <Cards stocks={stocks} /> : <div className="rounded-[20px] border border-cardbd bg-s1 px-3 py-2"><Table stocks={stocks} /></div>;
}
