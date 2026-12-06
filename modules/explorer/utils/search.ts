import { shortAddress } from "@/lib/format";
import { CIRCLES, circleName } from "@/modules/circles/constants/circles";
import { ASSETS } from "@/modules/market/constants/assets";
import { tokenLabel } from "@/modules/swap/utils/quote";
import type { SearchHit } from "../types/explorer";
import { isMe, ME_ADDRESS, type useLedger } from "./ledger";
import { pairText, usdc } from "./format";

/** Looks a query up as a round number, a signature, a token, a Circle or a wallet. At most eight hits. */
export function search(ledger: ReturnType<typeof useLedger>, query: string): SearchHit[] {
  const q = query.trim();
  if (!q) return [];
  const lq = q.toLowerCase();
  const hits: SearchHit[] = [];

  const asNumber = q.replace(/[#,\s]/g, "");
  if (/^\d+$/.test(asNumber)) {
    const round = ledger.roundById.get(+asNumber);
    if (round) hits.push({ type: "Round", title: `#${round.n.toLocaleString("en-US")}`, detail: `${round.txIds.length} transactions · ${usdc(round.volumeUsd)}`, href: `/explorer/round/${round.n}` });
  }
  if (q.length >= 3) {
    ledger.txs
      .filter((t) => t.id.toLowerCase().includes(lq))
      .slice(0, 3)
      .forEach((t) => hits.push({ type: "Transaction", title: shortAddress(t.id, 8, 6), detail: `${pairText(t)} · ${usdc(t.usd)}`, href: `/explorer/tx/${t.id}`, mono: true }));
  }
  const symbol = lq.replace(/x$/, "").toUpperCase();
  ASSETS.filter((a) => a.symbol === symbol || (lq.length >= 2 && (a.symbol.startsWith(symbol) || a.name.toLowerCase().includes(lq))))
    .slice(0, 3)
    .forEach((a) => hits.push({ type: "Token", title: `${tokenLabel(a.symbol)} · ${a.name}`, detail: `All transactions with ${tokenLabel(a.symbol)}`, href: `/explorer/txs?token=${a.symbol}`, symbols: [a.symbol] }));
  CIRCLES.filter((c) => circleName(c).toLowerCase().includes(lq) || `${tokenLabel(c.a)} ${tokenLabel(c.b)}`.toLowerCase().includes(lq))
    .slice(0, 3)
    .forEach((c) => hits.push({ type: "Circle", title: `${tokenLabel(c.a)} ↔ ${tokenLabel(c.b)}`, detail: `${usdc(c.matchedUsd)} matched in 24h`, href: `/circles/${c.id}`, symbols: [c.a, c.b] }));
  if (q.length >= 2) {
    const me = ["you", "your wallet", "me", "my wallet"].some((x) => x.startsWith(lq)) || ME_ADDRESS.toLowerCase().includes(lq);
    if (me) hits.push({ type: "Wallet", title: "Your wallet", detail: shortAddress(ME_ADDRESS, 6, 6), href: `/explorer/address/${ME_ADDRESS}` });
    const seen = new Set<string>();
    for (const t of ledger.txs) {
      if (hits.length >= 8) break;
      if (!isMe(t.wallet) && t.wallet.toLowerCase().includes(lq) && !seen.has(t.wallet)) {
        seen.add(t.wallet);
        hits.push({ type: "Wallet", title: shortAddress(t.wallet, 6, 6), detail: `${ledger.forWallet(t.wallet).length} transactions`, href: `/explorer/address/${t.wallet}`, mono: true });
      }
    }
  }
  return hits.slice(0, 8);
}
