"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { useFetchNews } from "@/modules/indexer/hooks/useIndexer";

const ago = (iso: string) => {
  const h = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000));
  return h < 1 ? "just now" : h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
};

/** Latest articles CoinGecko ties to this token. Hidden when there are none, never filled with generic headlines. */
export function StockNews({ symbol }: { symbol: string }) {
  const newsQ = useFetchNews(symbol);
  const items = newsQ.data ?? [];
  if (newsQ.isPending) return <Card><h2 className="mb-3 text-lg font-semibold">News</h2>{[0, 1, 2].map((i) => <div key={i} className="flex items-start gap-3 border-t border-bd py-3 first:border-0"><Skeleton className="h-12 w-16 shrink-0" /><div className="flex flex-1 flex-col gap-2"><Skeleton className="h-3.5 w-full" /><Skeleton className="h-3 w-1/3" /></div></div>)}</Card>;
  if (!items.length) return null;
  return (
    <Card>
      <h2 className="mb-1 text-lg font-semibold">News</h2>
      {items.map((n) => (
        <a key={n.url} href={n.url} target="_blank" rel="noreferrer" className="flex items-start gap-3 border-t border-bd py-3 first:border-0 hover:opacity-90">
          {n.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={n.image} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-lg bg-s2 object-cover" loading="lazy" referrerPolicy="no-referrer" />}
          <span className="min-w-0 flex-1">
            <b className="line-clamp-2 text-sm font-semibold">{n.title}</b>
            <small className="mt-0.5 block text-xs text-t3">{[n.source, ago(n.posted_at)].filter(Boolean).join(" · ")}</small>
          </span>
        </a>
      ))}
      <p className="mt-2 text-[11.5px] text-t3">News from CoinGecko.</p>
    </Card>
  );
}
