import { Card } from "@/components/ui/card";
import { money } from "@/lib/format";
import { PRICE_GUARD_PCT } from "@/modules/swap/constants/swap";

function Stat({ label, value, note, good }: { label: string; value: string; note: string; good?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <small className="text-xs text-t3">{label}</small>
      <b className={good ? "text-2xl font-semibold tabular-nums text-pos" : "text-2xl font-semibold tabular-nums"}>{value}</b>
      <span className="text-xs text-t2">{note}</span>
    </div>
  );
}

/** Four headline figures across every Circle. */
export function CirclesStats({ matched, swaps, circles, savedPct }: { matched: number; swaps: number; circles: number; savedPct: number }) {
  return (
    <Card className="grid grid-cols-4 gap-4 max-[900px]:grid-cols-2">
      <Stat label="Matched in 24 hours" value={money(matched, 0)} note="+12% from yesterday" />
      <Stat label="Swaps in 24 hours" value={swaps.toLocaleString("en-US")} note={`across ${circles} active circles`} />
      <Stat label="Saved vs Jupiter alone" value={`${savedPct.toFixed(2)}%`} note="average per matched swap" good />
      <Stat label="Price guard" value={`${PRICE_GUARD_PCT.toFixed(1)}%`} note="max distance from the reference" />
    </Card>
  );
}
