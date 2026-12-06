import { Card } from "@/components/ui/card";
import { KeyValue } from "@/components/ui/key-value";
import { money, tokenAmountPrecise } from "@/lib/format";
import { totalDrift, type DriftRow, type RebalancePlan } from "@/modules/portfolio/utils/plan";
import { tokenLabel } from "@/modules/swap/utils/quote";
import { cx } from "@/utils/cx";

/** The trades the draft target would need, before it is saved. */
export function ChangePreview({ ok, plan, rows }: { ok: boolean; plan: RebalancePlan; rows: DriftRow[] }) {
  const sells = plan.trades.filter((t) => t.side === "sell").reduce((s, t) => s + t.usd, 0);
  const buys = plan.trades.filter((t) => t.side === "buy").reduce((s, t) => s + t.usd, 0);
  const off = totalDrift(rows);
  return (
    <Card>
      <h2 className="text-lg font-semibold">What changes</h2>
      <p className="mt-1.5 mb-3 text-[13px] text-t3">Trades needed with this target, before you save.</p>
      {ok ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-field px-3.5 py-2.5">
              <small className="block text-xs text-t3">Sell</small>
              <b className="text-neg tabular-nums">{money(sells)}</b>
            </div>
            <div className="rounded-xl bg-field px-3.5 py-2.5">
              <small className="block text-xs text-t3">Buy</small>
              <b className="text-pos tabular-nums">{money(buys)}</b>
            </div>
          </div>
          <div className="mt-2 text-sm">
            <KeyValue label="Off target now">
              <span className={cx(off > 5 ? "text-warn" : "text-pos")}>{off.toFixed(1)}%</span>
            </KeyValue>
            {plan.trades.length ? (
              plan.trades.map((t) => (
                <KeyValue key={t.symbol} label={`${t.side === "sell" ? "Sell" : "Buy"} ${tokenAmountPrecise(t.units, t.symbol)} ${tokenLabel(t.symbol)}`}>
                  {money(t.usd)}
                </KeyValue>
              ))
            ) : (
              <p className="py-2 text-t3">No trades needed.</p>
            )}
          </div>
        </>
      ) : (
        <p className="text-sm text-neg">Fix the total first.</p>
      )}
    </Card>
  );
}
