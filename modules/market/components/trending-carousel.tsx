"use client";

import { animate } from "motion/react";
import type { AnimationPlaybackControls } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { TokenLogo } from "@/components/token/token-logo";
import { compactMoney, pct } from "@/lib/format";
import { TRENDING } from "../constants/market";
import { STOCK_BY_SYMBOL } from "../utils/stocks";
import { cx } from "@/utils/cx";

function Tile({ symbol }: { symbol: string }) {
  const s = STOCK_BY_SYMBOL[symbol]!;
  return (
    <Link href={`/markets/${symbol}`} draggable={false} aria-label={s.name} className="group flex w-33 shrink-0 flex-col items-center gap-2.5 rounded-[28px] p-1.5 text-center transition hover:bg-hov">
      <TokenLogo symbol={symbol} size={132} className="rounded-[28px]" />
      <span className="flex items-center gap-2 text-sm">
        <b className="font-semibold">{symbol}x</b>
        <span className={cx("font-medium tabular-nums", s.change24h >= 0 ? "text-pos" : "text-neg")}>{pct(s.change24h)}</span>
      </span>
      <small className="-mt-1.5 text-xs text-t3">{compactMoney(s.matched24h)} matched</small>
    </Link>
  );
}

/**
 * Trending stocks drifting left in a loop. The set is drawn twice so shifting by half its width is seamless;
 * hovering or focusing pauses it. Reduced-motion users get a static, scrollable row.
 */
export function TrendingCarousel() {
  const controls = useRef<AnimationPlaybackControls | null>(null);

  // Starts the drift when the track mounts; the returned function stops it again.
  const track = (el: HTMLDivElement | null) => {
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    controls.current = animate(el, { x: ["0%", "-50%"] }, { duration: TRENDING.length * 6, ease: "linear", repeat: Infinity });
    return () => controls.current?.stop();
  };

  return (
    <div
      className="relative overflow-x-auto [scrollbar-width:none] motion-safe:overflow-hidden"
      onPointerEnter={() => controls.current?.pause()}
      onPointerLeave={() => controls.current?.play()}
      onFocus={() => controls.current?.pause()}
      onBlur={() => controls.current?.play()}
    >
      <div ref={track} className="flex w-max gap-4">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex gap-4" aria-hidden={copy === 1 || undefined}>
            {TRENDING.map((t) => (
              <Tile key={t} symbol={t} />
            ))}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-linear-to-r from-bg to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-bg to-transparent" />
    </div>
  );
}
