"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons/icon";
import { cx } from "@/utils/cx";
import { useMatch } from "@/modules/match/components/match-provider";

/**
 * Small progress pill in the top bar for an order that is matching while the person is on another screen. It hides
 * where the order already shows itself: on its own Swap/Rebalance button and on the live view.
 */
export function JobPill() {
  const { run, state, result, seen } = useMatch();
  const pathname = usePathname();
  const hostPath = run?.spec.kind === "swap" ? "/swap" : "/rebalance";
  const visible = !!run && !!state && !(result && seen) && pathname !== hostPath && pathname !== "/match";

  const done = !!result;
  const failed = result?.outcome === "failed";
  const pct = done ? (failed ? 0 : 100) : state && state.total ? ((state.matched + state.jupiter) / state.total) * 100 : 0;
  const text = done ? (failed ? "Stopped" : `${run?.spec.kind === "swap" ? "Swap" : "Rebalance"} done`) : state?.phase === "find" ? "Sealed…" : state && state.matched > 0 ? `${Math.round((state.matched / state.total) * 100)}% matched` : "Matching…";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.2 }}>
          <Link href="/match" aria-label={`${text}. Open details`} className={cx("inline-flex h-10.5 items-center gap-2 rounded-[21px] bg-s1 pr-3.5 pl-2.5 text-sm font-semibold transition hover:bg-hov", done ? (failed ? "text-neg" : "text-pos") : "text-t1")}>
            <span className="relative grid size-5.5 place-items-center">
              <svg className="absolute inset-0 size-full" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" fill="none" stroke="var(--s2)" strokeWidth={3} />
                <motion.circle cx="12" cy="12" r="9" fill="none" stroke={failed ? "var(--neg)" : done ? "var(--pos)" : "var(--ac)"} strokeWidth={3} strokeLinecap="round" transform="rotate(-90 12 12)" initial={false} animate={{ pathLength: Math.max(0.04, pct / 100) }} transition={{ duration: 0.35, ease: "linear" }} />
              </svg>
              {done && <Icon name={failed ? "alert" : "check"} size={14} />}
            </span>
            <span className="max-[560px]:hidden">{text}</span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
