"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons/icon";
import { useToast } from "@/components/shell/toast-provider";
import { cx } from "@/utils/cx";

const TILE =
  "group flex h-28 flex-col items-start justify-between rounded-[20px] bg-acsoft p-4 text-left text-base font-semibold text-act transition hover:bg-[color-mix(in_srgb,var(--ac)_22%,var(--s1))] active:scale-[.97] phone:h-22 phone:w-30 phone:shrink-0 phone:snap-start phone:rounded-2xl phone:bg-[color-mix(in_srgb,var(--ac)_16%,transparent)] phone:p-3.5 phone:text-sm phone:backdrop-blur-xl";

function Disc({ children }: { children: ReactNode }) {
  return <span className="contents">{children}</span>;
}

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0 text-act">
      {children}
    </svg>
  );
}

const TARGET = (
  <Glyph>
    <path fill="currentColor" fillRule="evenodd" d="M12 5.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13Zm0 4.5a2 2 0 1 0 0 4a2 2 0 0 0 0-4Z" />
    <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M12 1.75v2.5M12 19.75v2.5M1.75 12h2.5M19.75 12h2.5" />
  </Glyph>
);
const WITHDRAW = (
  <Glyph>
    <path fill="currentColor" d="M12 2.5a1 1 0 0 1 .7.29l4 4a1 1 0 1 1-1.4 1.42L13 5.91V15a1 1 0 1 1-2 0V5.91L8.7 8.21a1 1 0 1 1-1.4-1.42l4-4A1 1 0 0 1 12 2.5ZM4 14a1 1 0 0 1 1 1v2.25c0 .97.78 1.75 1.75 1.75h10.5c.97 0 1.75-.78 1.75-1.75V15a1 1 0 1 1 2 0v2.25A3.75 3.75 0 0 1 17.25 21H6.75A3.75 3.75 0 0 1 3 17.25V15a1 1 0 0 1 1-1Z" />
  </Glyph>
);
const CIRCLE = (
  <Glyph>
    <path fill="currentColor" fillRule="evenodd" d="M12 1.75a10.25 10.25 0 1 0 0 20.5a10.25 10.25 0 0 0 0-20.5ZM13 8a1 1 0 1 0-2 0v3H8a1 1 0 1 0 0 2h3v3a1 1 0 1 0 2 0v-3h3a1 1 0 1 0 0-2h-3V8Z" />
  </Glyph>
);
const SEND = (
  <Glyph>
    <path fill="currentColor" d="M21.2 2.8c.5.5.62 1.27.32 1.9l-7.4 16.3c-.47 1.03-1.98.93-2.3-.15l-1.6-5.4 4.06-4.06a1 1 0 0 0-1.42-1.42L8.8 14.03l-5.4-1.6c-1.08-.32-1.18-1.83-.15-2.3L19.3 2.48c.63-.3 1.4-.18 1.9.32Z" />
  </Glyph>
);

/** Four shortcuts in a 2x2 grid. Moving money needs the wallet program, which is not connected yet. */
export function QuickActions() {
  const toast = useToast();
  const later = (what: string) => () => toast.show(`${what} needs the wallet program, which is not connected to this build yet.`);
  return (
    <div className="grid grid-cols-2 gap-3 phone:-mx-4 phone:flex phone:relative phone:z-10 phone:-mt-4 phone:snap-x phone:scroll-pl-4 phone:gap-2.5 phone:overflow-x-auto phone:px-4 phone:pb-1 phone:[scrollbar-width:none] phone:[&::-webkit-scrollbar]:hidden">
      <Link href="/target" className={TILE}>
        <Disc>{TARGET}</Disc>
        Set target
      </Link>
      <button type="button" className={TILE} onClick={later("Withdrawing")}>
        <Disc>{WITHDRAW}</Disc>
        Withdraw
      </button>
      <Link href="/swap" className={TILE}>
        <Disc>{CIRCLE}</Disc>
        <span className="phone:hidden">Start a new Circle</span>
        <span className="hidden phone:inline">New Circle</span>
      </Link>
      <button type="button" className={cx(TILE, "hidden phone:flex")} onClick={later("Depositing")}>
        <Disc>
          <Icon name="deposit" size={24} />
        </Disc>
        Deposit
      </button>
      <button type="button" className={TILE} onClick={later("Sending")}>
        <Disc>{SEND}</Disc>
        Send
      </button>
      <Link href="/markets" className={cx(TILE, "hidden phone:flex")}>
        <Disc>
          <Icon name="markets" size={24} />
        </Disc>
        Markets
      </Link>
    </div>
  );
}
