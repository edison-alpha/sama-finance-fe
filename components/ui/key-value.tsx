import type { ReactNode } from "react";

/** Label on the left, figure on the right. Used in review sheets and receipts. */
export function KeyValue({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <span className="text-t2">{label}</span>
      <span className="text-right font-medium tabular-nums">{children}</span>
    </div>
  );
}
