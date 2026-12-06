"use client";

import { cx } from "@/utils/cx";
import Link from "next/link";
import { useMemo } from "react";
import { Icon } from "@/components/icons/icon";
import { TokenStack } from "@/components/token/token-logo";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { money, waitText } from "@/lib/format";
import { tokenLabel } from "@/modules/swap/utils/quote";
import { CircleBadge } from "../components/circle-badge";
import { ClosedMatches } from "../components/closed-matches";
import { HowMatchingWorks } from "../components/how-matching-works";
import { SealedOrders } from "../components/sealed-orders";
import { CIRCLE_BY_ID } from "../constants/circles";
import { closedMatches, sealedOrders } from "../utils/circles";

/** The `/circles/[id]` screen: figures, sealed orders in this round, recent matches and how matching works. */
export default function CirclePage({ id }: { id: string }) {
  const circle = CIRCLE_BY_ID[id.toLowerCase()];
  const now = useMemo(() => Date.now(), []);

  if (!circle) {
    return (
      <Card className="mx-auto my-10 max-w-130">
        <EmptyState icon="circles" title="Circle not found" action={<Link href="/circles" className={buttonClass({})}>Back to Circles</Link>}>
          There is no Circle with that id.
        </EmptyState>
      </Card>
    );
  }

  const name = `${tokenLabel(circle.a)} ↔ ${tokenLabel(circle.b)}`;
  const stats: Array<[string, string]> = [
    ["Matched 24h", money(circle.matchedUsd, 0)],
    ["Swaps matched", String(circle.swaps)],
    ["Average saved", `${circle.savedPct.toFixed(2)}%`],
    ["Typical wait", waitText(circle.status === "busy" ? 105 : circle.status === "steady" ? 165 : 240)],
  ];

  return (
    <div className="mx-auto w-full max-w-300">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-[13px] font-medium text-t2">
        <Link href="/circles" className="hover:text-t1">
          Circles
        </Link>
        <Icon name="chev-right" size={14} />
        <span className="text-t1">{name}</span>
      </nav>
      <div className="mb-5 flex flex-wrap items-center gap-4 phone:flex-col phone:items-start">
        <TokenStack symbols={[circle.a, circle.b]} size={48} overlap="-ml-3" />
        <div className="min-w-0 flex-1">
          <h1 className="flex flex-wrap items-center gap-2.5 text-[26px] leading-tight font-semibold tracking-tight">
            {name}
            <CircleBadge status={circle.status} />
          </h1>
          <p className="mt-1 text-sm text-t2">{circle.people} people swapped here in the last 24 hours. Their orders are matched together when each round closes.</p>
        </div>
        <Link href={`/swap?from=${circle.a}&to=${circle.b}`} className={cx(buttonClass({ variant: "primary" }), "phone:w-full")}>
          <Icon name="swap" size={18} />
          Swap in this circle
        </Link>
      </div>
      <Card className="mb-4 grid grid-cols-4 gap-4 max-[760px]:grid-cols-2">
        {stats.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1">
            <small className="text-xs text-t3">{label}</small>
            <b className="text-xl font-semibold tabular-nums">{value}</b>
          </div>
        ))}
      </Card>
      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-4 max-[900px]:grid-cols-1">
        <div className="flex flex-col gap-4">
          <SealedOrders a={circle.a} b={circle.b} orders={sealedOrders(circle)} />
          <ClosedMatches matches={closedMatches(circle, now)} />
        </div>
        <HowMatchingWorks />
      </div>
    </div>
  );
}
