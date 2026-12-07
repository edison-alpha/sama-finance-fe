import { useMemo } from "react";
import { useFetchCircles } from "@/modules/indexer/hooks/useIndexer";
import type { IdxCircle } from "@/modules/indexer/types/indexer";
import type { Circle, CircleStatus } from "../types/circles";

const status = (fills24h: number): CircleStatus => (fills24h >= 6 ? "busy" : fills24h >= 2 ? "steady" : "quiet");

/** A circle as the screens show it, built from what the indexer saw settle on chain. Figures the chain cannot prove (savings, queue) stay at zero. */
// The detail endpoint returns the id but not the two symbols, so they come from the id ("aaplx-nvdax") when absent.
export const toCircle = (c: IdxCircle, now: number): Circle => ({
  id: c.id,
  a: c.a ?? c.id.split("-")[0]!.toUpperCase(),
  b: c.b ?? c.id.split("-")[1]!.toUpperCase(),
  status: status(c.fills_24h),
  people: c.people,
  agents: 0,
  matchedUsd: c.volume_24h_usd,
  swaps: c.fills_24h,
  savedPct: 0,
  lastMinutes: Math.max(0, Math.round((now - c.last_at) / 60000)),
  waiting: 0,
  mine: false,
  creator: c.creator?.address ?? null,
  open: false,
});

export function useCircles() {
  const q = useFetchCircles();
  const circles = useMemo(() => {
    const now = Date.now();
    return (q.data?.items ?? []).map((c) => toCircle(c, now));
  }, [q.data]);
  return { circles, total: q.data?.total ?? 0, isPending: q.isPending, volumeUsd: (q.data?.items ?? []).reduce((s, c) => s + c.volume_usd, 0) };
}
