"use client";

import { AnimatePresence, motion, useDragControls } from "motion/react";
import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons/icon";
import { IconButton } from "@/components/ui/button";
import { usePhone } from "@/lib/hooks/use-phone";

const DrawerDismiss = createContext<() => void>(() => {});

/** Closes the nearest drawer with its slide-out animation. */
export const useDrawerDismiss = () => useContext(DrawerDismiss);

/**
 * Side sheet on the native `<dialog>` element. On desktop it slides in from the right; on phones it is a bottom
 * sheet with a grabber that can be dragged down to close. Focus trap, Escape and inert page come from the browser.
 * `onClose` runs once the exit animation has finished.
 */
export function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const id = useId();
  const phone = usePhone();
  const drag = useDragControls();
  const [open, setOpen] = useState(true);
  const dismiss = () => setOpen(false);
  const off = phone ? { y: "100%" } : { x: "100%" };
  const on = phone ? { y: 0 } : { x: 0 };

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => e.target === e.currentTarget && dismiss()}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 text-t1 backdrop:bg-transparent"
    >
      <AnimatePresence onExitComplete={onClose}>
        {open && (
          <>
            <motion.div key="scrim" aria-hidden className="absolute inset-0 bg-scrim" onClick={dismiss} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: "easeOut" }} />
            <motion.aside
              key="panel"
              className="absolute right-0 bottom-0 flex flex-col bg-s1 will-change-transform phone:inset-x-0 phone:max-h-[90dvh] phone:w-full phone:rounded-t-3xl desk:inset-y-0 desk:w-105"
              initial={off}
              animate={on}
              exit={off}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              drag={phone ? "y" : false}
              dragControls={drag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => (info.offset.y > 110 || info.velocity.y > 600) && dismiss()}
            >
              <div className="touch-none select-none" onPointerDown={(e) => phone && drag.start(e)}>
                <div className="mx-auto mt-2 hidden h-1 w-10 rounded-full bg-bd phone:block" aria-hidden />
                <div className="flex items-center justify-between py-3 pr-4 pl-6 phone:pl-5 desk:py-4">
                  <h2 id={id} className="text-lg font-semibold tracking-tight">
                    {title}
                  </h2>
                  <IconButton label={`Close ${title.toLowerCase()}`} className="phone:size-9 phone:rounded-full phone:bg-s2" onClick={dismiss}>
                    <Icon name="close" />
                  </IconButton>
                </div>
              </div>
              <div className="flex-1 overflow-auto px-6 pt-1 pb-8 phone:px-4 phone:pb-[max(24px,env(safe-area-inset-bottom))]">
                <DrawerDismiss.Provider value={dismiss}>{children}</DrawerDismiss.Provider>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </dialog>
  );
}
