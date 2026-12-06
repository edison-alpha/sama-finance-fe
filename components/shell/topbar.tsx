"use client";

import Link from "next/link";
import { useState } from "react";
import { LogoMark } from "@/components/brand/logo";
import { Icon } from "@/components/icons/icon";
import { IconButton } from "@/components/ui/button";
import { WalletButton } from "@/components/wallet/wallet-button";
import { JobPill } from "@/modules/match/components/job-pill";
import { NotificationsMenu } from "@/modules/notifications/components/notifications-menu";
import { TopbarSearch } from "@/modules/search/components/topbar-search";
import { SettingsDialog } from "@/modules/settings/components/settings-dialog";

/** Sticky top bar: brand mark on phones, search in the middle, notifications, settings and wallet on the right. */
export function Topbar() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 grid h-16 grid-cols-[minmax(0,1fr)_minmax(0,360px)_minmax(0,1fr)] items-center gap-3 bg-bg px-6 phone:grid-cols-[auto_minmax(0,1fr)_auto] phone:gap-2 phone:px-4">
      <div className="flex items-center">
        <Link href="/" aria-label="SAMA home" className="hidden phone:block">
          <LogoMark className="h-6 w-auto" />
        </Link>
      </div>
      <TopbarSearch />
      <div className="flex items-center justify-end gap-1.5">
        <NotificationsMenu />
        <IconButton label="Settings" className="max-[520px]:hidden" onClick={() => setSettingsOpen(true)}>
          <Icon name="settings" />
        </IconButton>
        <JobPill />
        <WalletButton />
      </div>
      {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
    </header>
  );
}
