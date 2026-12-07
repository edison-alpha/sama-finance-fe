"use client";

import { Icon } from "@/components/icons/icon";
import { TokenLogo } from "@/components/token/token-logo";
import { money, tokenAmountPrecise } from "@/lib/format";
import type { RebalancePlan } from "@/modules/portfolio/utils/plan";
import { FEE_RATE, tokenLabel } from "@/modules/swap/utils/quote";
import { cx } from "@/utils/cx";

/** What this asset would do under the draft target: sell, buy, or nothing. */
function Change({ symbol, plan }: { symbol: string; plan: RebalancePlan | null }) {
  if (!plan) return <small className="text-t3">–</small>;
  const trade = plan.trades.find((t) => t.symbol === symbol);
  if (trade) {
    const units = trade.side === "sell" ? trade.units : trade.units * (1 - FEE_RATE);
    return (
      <>
        <b className={cx("font-semibold", trade.side === "sell" ? "text-neg" : "text-pos")}>
          {trade.side === "sell" ? "Sell" : "Buy"} {money(trade.usd)}
        </b>
        <small className="text-xs text-t3 tabular-nums">
          {tokenAmountPrecise(units, symbol)} {tokenLabel(symbol)}
        </small>
      </>
    );
  }
  if (symbol === "USDC") {
    const sells = plan.trades.filter((t) => t.side === "sell").reduce((s, t) => s + t.usd, 0);
    const buys = plan.trades.filter((t) => t.side === "buy").reduce((s, t) => s + t.usd, 0);
    const net = buys - sells;
    if (Math.abs(net) >= 1) {
      return net > 0 ? (
        <>
          <b className="font-semibold text-neg">Use {money(net)}</b>
          <small className="text-xs text-t3">Cash for buys</small>
        </>
      ) : (
        <>
          <b className="font-semibold text-pos">Add {money(-net)}</b>
          <small className="text-xs text-t3">Cash from sells</small>
        </>
      );
    }
  }
  return <small className="text-t3">No change</small>;
}

/** One asset on the Target screen: how it is held now, what the draft would do, a slider and a number field. */
export function TargetRow({ symbol, value, now, plan, onChange, onRemove }: { symbol: string; value: number; now: number; plan: RebalancePlan | null; onChange: (v: number) => void; onRemove?: () => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,150px)_minmax(0,110px)_minmax(0,1fr)_64px_28px] items-center gap-3 border-t border-bd py-3 first:border-0 max-[600px]:grid-cols-[minmax(0,1fr)_64px_28px] max-[600px]:gap-y-2">
      <span className="flex items-center gap-2.5">
        <TokenLogo symbol={symbol} size={28} />
        <span className="flex flex-col leading-tight">
          <b className="text-sm font-semibold">{tokenLabel(symbol)}</b>
          <small className="text-xs text-t3">Now {now.toFixed(1)}%</small>
        </span>
      </span>
      <span className="flex flex-col items-end text-[13px] leading-tight max-[600px]:order-3 max-[600px]:col-span-3 max-[600px]:flex-row max-[600px]:items-baseline max-[600px]:justify-between">
        <Change symbol={symbol} plan={plan} />
      </span>
      <input type="range" min={0} max={100} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={`${tokenLabel(symbol)} target percent`} className="h-1.5 w-full accent-ac max-[600px]:order-2 max-[600px]:col-span-3" />
      <label className="flex h-10 items-center justify-center rounded-[10px] bg-field text-sm font-medium tabular-nums focus-within:ring-2 focus-within:ring-ac max-[600px]:order-1">
        <input inputMode="numeric" value={value} onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "")))} aria-label={`${tokenLabel(symbol)} target percent`} className="w-8 bg-transparent text-right outline-none" />%
      </label>
      <button type="button" onClick={onRemove} disabled={!onRemove} aria-label={`Remove ${tokenLabel(symbol)} from the target`} className="grid size-7 place-items-center rounded-full text-t3 transition hover:bg-hov hover:text-t1 disabled:invisible max-[600px]:order-1">
        <Icon name="close" size={14} />
      </button>
    </div>
  );
}
