"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons/icon";
import { BOTTOM_NAV, isActive } from "@/lib/nav";
import { cx } from "@/utils/cx";

const tab = "flex w-16 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium text-t3 aria-[current=page]:text-t1 aria-expanded:text-t1 [&[aria-current=page]_svg]:text-ac";

/** Phone tab bar. The fifth tab opens the full sidebar as a drawer. */
export function BottomBar({ moreOpen, onMore }: { moreOpen: boolean; onMore: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-35 hidden justify-around bg-bg px-2 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] phone:flex" aria-label="Main">
      {BOTTOM_NAV.map((item) => {
        const active = isActive(pathname, { href: item.href, also: item.swap ? ["/rebalance", "/orders"] : undefined });
        return (
          <Link key={item.href} href={item.href} className={tab} aria-current={active ? "page" : undefined}>
            <span className={cx("grid place-items-center", item.swap && "h-7.5 w-10 rounded-xl bg-ac text-acink [&_svg]:text-acink!")}>
              <Icon name={item.icon} />
            </span>
            {item.label}
          </Link>
        );
      })}
      <button type="button" className={tab} onClick={onMore} aria-expanded={moreOpen}>
        <Icon name="more" />
        More
      </button>
    </nav>
  );
}
