"use client";

import { AnimatePresence, motion } from "motion/react";
import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons/icon";
import { IconButton } from "@/components/ui/button";

const DrawerDismiss = createContext<() => void>(() => {});

/** Closes the nearest drawer with its slide-out animation. */
export const useDrawerDismiss = () => useContext(DrawerDismiss);

/**
 * Side sheet on the native `<dialog>` element, sliding in from the right: focus trap, Escape and the scrim come from
 * the browser. `onClose` runs once the exit animation has finished.
 */
export function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(true);
  const dismiss = () => setOpen(false);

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
              className="absolute inset-y-0 right-0 flex w-[min(420px,100vw)] flex-col bg-s1 will-change-transform"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between py-4 pr-4 pl-6">
                <h2 id={id} className="text-lg font-semibold tracking-tight">
                  {title}
                </h2>
                <IconButton label={`Close ${title.toLowerCase()}`} onClick={dismiss}>
                  <Icon name="close" />
                </IconButton>
              </div>
              <div className="flex-1 overflow-auto px-6 pt-1 pb-8">
                <DrawerDismiss.Provider value={dismiss}>{children}</DrawerDismiss.Provider>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </dialog>
  );
}
