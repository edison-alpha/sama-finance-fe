const MIN = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

/** "Just now", "14 min ago", "5 hr ago", "Yesterday", "Dec 3". `now` is passed in so one screen uses one clock. */
export function relativeTime(ts: number, now: number): string {
  const d = now - ts;
  if (d < 45_000) return "Just now";
  if (d < HOUR) return `${Math.round(d / MIN)} min ago`;
  const date = new Date(ts);
  const today = new Date(now);
  if (d < DAY && date.getDate() === today.getDate()) return `${Math.round(d / HOUR)} hr ago`;
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** "Today", "Yesterday" or "Monday, Dec 3": group headings in lists. */
export function dayLabel(ts: number, now: number): string {
  const d = new Date(ts);
  const today = new Date(now);
  if (d.toDateString() === today.toDateString()) return "Today";
  today.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}
