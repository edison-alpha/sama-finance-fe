import { Icon } from "@/components/icons/icon";
import { Card } from "@/components/ui/card";
import { clockTime } from "@/lib/format";
import type { ClosedMatch } from "../types/circles";

/** The latest rounds that closed with a match. */
export function ClosedMatches({ matches }: { matches: ClosedMatch[] }) {
  return (
    <Card>
      <h2 className="mb-1 text-lg font-semibold">Recent matches</h2>
      {matches.map((m) => (
        <div key={m.id} className="flex items-center gap-3 border-t border-bd py-3 first:border-0">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--pos)_14%,transparent)] text-pos">
            <Icon name="check" size={16} />
          </span>
          <span className="flex flex-1 flex-col leading-tight">
            <b className="text-sm font-semibold tabular-nums">{m.title}</b>
            <small className="mt-0.5 text-xs text-t2">{m.detail}</small>
          </span>
          <span className="text-xs text-t3">{clockTime(m.at)}</span>
        </div>
      ))}
    </Card>
  );
}
