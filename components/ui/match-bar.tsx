"use client";

import { motion } from "motion/react";
import { cx } from "@/utils/cx";

const SPRING = { type: "spring", stiffness: 140, damping: 24 } as const;

/** Share of an order matched with people (blue) and filled on Jupiter (grey), in percent. Widths animate. */
export function MatchBar({ matched, jupiter, className }: { matched: number; jupiter: number; className?: string }) {
  return (
    <div className={cx("flex h-1.5 overflow-hidden rounded-full bg-s2", className)} aria-hidden="true">
      <motion.i className="block h-full rounded-full bg-match" initial={false} animate={{ width: `${matched}%` }} transition={SPRING} />
      <motion.i className="block h-full bg-[color-mix(in_srgb,var(--t3)_45%,var(--s2))]" initial={false} animate={{ width: `${jupiter}%` }} transition={SPRING} />
    </div>
  );
}
