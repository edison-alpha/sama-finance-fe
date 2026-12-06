"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons/icon";
import { BOTTOM_NAV, isActive } from "@/lib/nav";

const tab = "flex flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-1.5 text-[11px] font-medium text-t2 transition-colors aria-[current=page]:bg-hov aria-[current=page]:text-ac active:scale-95";

/** Phone tab bar. There is no sidebar on phones: other screens open from here, from search and from links. */
export function BottomBar() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-35 hidden items-center gap-1 rounded-full border border-bd bg-[color-mix(in_srgb,var(--s1)_82%,transparent)] p-1.5 shadow-pop backdrop-blur-xl phone:flex" aria-label="Main">
      {BOTTOM_NAV.map((item) => {
        const active = isActive(pathname, { href: item.href, also: item.swap ? ["/rebalance", "/orders"] : undefined });
        return (
          <Link key={item.href} href={item.href} className={tab} aria-current={active ? "page" : undefined}>
            <Icon name={item.icon} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
