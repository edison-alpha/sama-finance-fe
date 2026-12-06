"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { env } from "@/lib/env";
import { useLocalFlag } from "@/lib/hooks/use-local-flag";
import { BottomBar } from "@/components/shell/bottom-bar";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";

/** Sidebar + top bar + content (desktop), top bar + content + bottom bar (phone). */
export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useLocalFlag("collapsed");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className="group/app" data-collapsed={collapsed ? "" : undefined} data-drawer={drawerOpen ? "" : undefined}>
      <Sidebar collapsed={collapsed} onToggleCollapsed={() => setCollapsed(!collapsed)} onNavigate={closeDrawer} />
      <div className="ml-55 min-h-screen transition-[margin] duration-200 desk:group-data-[collapsed]/app:ml-16 phone:ml-0">
        <Topbar />
        <main className="mx-auto max-w-310 px-6 pt-2 pb-30 outline-none phone:px-4 phone:pt-1 phone:pb-[calc(120px+env(safe-area-inset-bottom))]" id="view" tabIndex={-1}>
          {children}
          {env.mock && <MockBanner />}
        </main>
      </div>
      <BottomBar moreOpen={drawerOpen} onMore={() => setDrawerOpen((o) => !o)} />
      <AnimatePresence>
        {drawerOpen && <motion.div className="fixed inset-0 z-39 bg-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={closeDrawer} />}
      </AnimatePresence>
    </div>
  );
}

/** Required whenever fixtures are served (PRD FR-F1): visible on every screen, no dismiss button. */
function MockBanner() {
  return (
    <p className="mt-7 mb-2 text-center text-[11.5px] text-t3" role="status">
      Mock data. Prices, Circles and matches on this screen are fixtures, not market results. Nothing is signed or sent.
    </p>
  );
}
