import { Icon } from "@/components/icons/icon";
import { Card } from "@/components/ui/card";
import { CardHeading, ListRow, RowIcon } from "@/components/ui/list-row";
import { clockTime } from "@/lib/format";
import type { RecentMatch } from "@/modules/market/constants/pairs";

/** Latest matches for the pair, newest first. Ring matches use the refresh icon. */
export function RecentMatches({ matches }: { matches: RecentMatch[] }) {
  return (
    <Card className="px-4 pt-4 pb-2.5">
      <CardHeading title="Recent matches" live right={<span className="text-match">Live</span>} />
      {matches.map((m, i) => (
        <ListRow
          key={m.id}
          enter={i === 0}
          lead={
            <RowIcon tone="match">
              <Icon name={m.kind === "ring" ? "refresh" : "merge"} size={16} />
            </RowIcon>
          }
          title={m.title}
          detail={m.detail}
          trail={clockTime(m.at)}
        />
      ))}
    </Card>
  );
}
