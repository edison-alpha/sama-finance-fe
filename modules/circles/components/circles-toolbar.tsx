"use client";

import { Icon } from "@/components/icons/icon";
import { Segmented } from "@/components/ui/segmented";
import { SheetPill } from "@/components/ui/sheet-select";
import { cx } from "@/utils/cx";
import { SORTS } from "../constants/view";
import type { CircleSort, CircleTab, CircleView } from "../types/circles";

const VIEWS: Array<{ value: CircleView; label: string; icon: "activity" | "portfolio" }> = [
  { value: "list", label: "List", icon: "activity" },
  { value: "cards", label: "Cards", icon: "portfolio" },
];

/** All/your pairs tabs, the sort and the layout switch. */
export function CirclesToolbar({ tab, onTab, counts, sort, onSort, view, onView }: { tab: CircleTab; onTab: (t: CircleTab) => void; counts: Record<CircleTab, number>; sort: CircleSort; onSort: (s: CircleSort) => void; view: CircleView; onView: (v: CircleView) => void }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 phone:flex-nowrap phone:gap-2 phone:overflow-x-auto">
      <div role="radiogroup" aria-label="Show" className="hidden shrink-0 gap-2 phone:flex">
        {([["all", `All ${counts.all}`], ["yours", `Your pairs ${counts.yours}`]] as const).map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={tab === v} onClick={() => onTab(v)} className="h-9 rounded-full bg-s1 px-4 text-sm font-medium whitespace-nowrap text-t2 transition active:scale-95 aria-checked:bg-t1 aria-checked:font-semibold aria-checked:text-bg">
            {l}
          </button>
        ))}
      </div>
      <SheetPill label="Sort by" value={sort} onChange={onSort} options={SORTS} className="hidden phone:inline-flex" />
      <Segmented
        className="phone:hidden"
        label="Show"
        value={tab}
        onChange={onTab}
        options={[
          { value: "all", label: `All circles · ${counts.all}` },
          { value: "yours", label: `Your pairs · ${counts.yours}` },
        ]}
      />
      <label className="ml-auto flex h-10 phone:hidden items-center gap-2 rounded-xl bg-field px-3 text-[13px] text-t2">
        Sort
        <select value={sort} onChange={(e) => onSort(e.target.value as CircleSort)} className="bg-transparent font-medium text-t1 outline-none">
          {SORTS.map((s) => (
            <option key={s.value} value={s.value} className="bg-s1">
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <div role="group" aria-label="Layout" className="flex gap-0.5 rounded-xl bg-field p-[3px] phone:hidden">
        {VIEWS.map((v) => (
          <button key={v.value} type="button" aria-label={v.label} aria-pressed={view === v.value} onClick={() => onView(v.value)} className={cx("grid size-8 place-items-center rounded-[9px] text-t2 transition hover:text-t1 aria-pressed:bg-s2 aria-pressed:text-t1")}>
            <Icon name={v.icon} size={18} />
          </button>
        ))}
      </div>
    </div>
  );
}
