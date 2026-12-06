import { useMasked } from "@/modules/settings/utils/settings";
import { money } from "@/lib/format";

/** What SAMA saved against swapping on Jupiter alone, over the past 30 days. */
export function SavedCard({ usd, trades, matchedPct }: { usd: number; trades: number; matchedPct: number }) {
  const mask = useMasked();
  return (
    <section className="rounded-[20px] bg-s1 p-5">
      <div className="text-sm text-t2">Saved with SAMA</div>
      <div className="mt-1.5 flex items-baseline gap-2.5">
        <b className="text-[30px] font-bold tracking-tight tabular-nums">{mask(money(usd))}</b>
        <span className="text-[13px] text-t2">past 30 days</span>
      </div>
      <p className="mt-1.5 text-[13.5px] leading-snug text-t2">
        vs swapping on Jupiter alone. {trades} trades, {matchedPct}% matched on average.
      </p>
    </section>
  );
}
