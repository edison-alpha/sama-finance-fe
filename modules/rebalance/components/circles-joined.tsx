import { Icon } from "@/components/icons/icon";
import { Card } from "@/components/ui/card";
import { CardHeading, ListRow, RowIcon } from "@/components/ui/list-row";
import { money } from "@/lib/format";
import type { PairLeg } from "@/modules/portfolio/utils/plan";
import { tokenLabel } from "@/modules/swap/utils/quote";

const STATUS: Record<PairLeg["stats"]["status"], string> = { busy: "Busy", steady: "Steady", quiet: "Quiet", none: "New" };

/** The Circles a rebalance would join, with the share of each trade likely to match. */
export function CirclesJoined({ pairs }: { pairs: PairLeg[] }) {
  return (
    <Card className="px-4 pt-4 pb-2.5">
      <CardHeading title="Circles your trades join" live right={<span className="text-match">Live</span>} />
      {pairs.length ? (
        <>
          {pairs.map((p) => (
            <ListRow
              key={`${p.a}-${p.b}`}
              href={`/circles/${[p.a, p.b].sort().join("-").toLowerCase()}`}
              lead={
                <RowIcon tone="match">
                  <Icon name="merge" size={16} />
                </RowIcon>
              }
              title={`${tokenLabel(p.a)} → ${tokenLabel(p.b)} · ${money(p.usd)}`}
              detail={p.stats.status === "none" ? "No Circle yet · your trade opens one" : `${STATUS[p.stats.status]} · ${p.stats.people} people`}
              trail={`${p.low}–${p.high}%`}
            />
          ))}
          <ListRow
            lead={
              <RowIcon tone="jupiter">
                <Icon name="flash" size={16} />
              </RowIcon>
            }
            title="Rest via Jupiter"
            detail="Only what isn't matched in 5 min"
            trail="Backup"
          />
        </>
      ) : (
        <p className="py-4.5 text-center text-sm text-t2">No trades, so no Circles to join.</p>
      )}
    </Card>
  );
}
