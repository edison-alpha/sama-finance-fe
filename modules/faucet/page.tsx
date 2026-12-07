"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonList } from "@/components/ui/skeleton";
import { TokenLogo } from "@/components/token/token-logo";
import { useSession } from "@/components/wallet/session-context";
import { useToast } from "@/components/shell/toast-provider";
import { env } from "@/lib/env";
import { nf } from "@/lib/format";
import { txUrl } from "@/lib/solana";
import { useAssets } from "@/modules/assets/components/assets-provider";
import { cx } from "@/utils/cx";
import { FaucetArt } from "./components/faucet-art";
import { Turnstile, type TurnstileHandle } from "./components/turnstile";
import { useClaimFaucet, useFaucetInfo } from "./hooks/useClaimFaucet";
import { FaucetError } from "./utils/api";

/** "23 h 59 min", "4 min 10 s": how long until a token can be claimed again. */
const countdown = (s: number): string => {
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  if (s >= 60) return `${Math.floor(s / 60)}m ${s % 60}s`;
  return `${s}s`;
};

/** The `/faucet` screen: one Claim button per test token, each locked for a day once used. */
export default function FaucetScreen() {
  const { address } = useSession();
  const { assets } = useAssets();
  const toast = useToast();
  const info = useFaucetInfo(address);
  const claim = useClaimFaucet(address);
  const widget = useRef<TurnstileHandle>(null);
  const [token, setToken] = useState<string | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);
  // When each token unlocks again, as a clock time (ms), so one timer drives every row.
  const [until, setUntil] = useState<Record<string, number>>({});
  const [now, setNow] = useState(() => Date.now());
  const [last, setLast] = useState<{ label: string; amount: number; sig?: string } | null>(null);

  const siteKey = env.turnstileSiteKey;
  // A site key in this build means a token is always required, whatever an older server says; the server is the real gate.
  const needsCheck = !!siteKey || (info.data?.humanCheck ?? false);
  const missingKey = needsCheck && !siteKey;
  const claiming = claim.isPending ? claim.variables?.symbols[0]?.toUpperCase() : undefined;

  // The server's view of the cooldowns replaces what we guessed locally.
  useEffect(() => {
    if (!info.data) return;
    const t = Date.now();
    setUntil(Object.fromEntries(Object.entries(info.data.cooldowns).map(([sym, s]) => [sym, t + s * 1000])));
    setNow(t);
  }, [info.data, info.dataUpdatedAt]);
  const ticking = Object.values(until).some((t) => t > now);
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [ticking]);

  const rows = useMemo(() => {
    if (!info.data) return [];
    const bySym = new Map(assets.map((a) => [a.symbol.toUpperCase(), a]));
    return info.data.defaults.flatMap((sym) => {
      const a = bySym.get(sym.toUpperCase());
      return a ? [{ key: sym.toUpperCase(), symbol: a.symbol, label: a.label, name: a.name, amount: a.kind === "cash" ? info.data!.usdcUnits : info.data!.stockUnits }] : [];
    });
  }, [assets, info.data]);

  const soldOut = (info.data?.remainingToday ?? 1) <= 0;
  const humanReady = !needsCheck || !!token;

  const submit = (key: string, symbol: string, label: string, amount: number) => {
    claim.mutate(
      { symbols: [symbol], token: token ?? undefined },
      {
        onSuccess: (r) => {
          setUntil((u) => ({ ...u, [key]: Date.now() + (r.next_claim_in_s ?? 86_400) * 1000 }));
          setNow(Date.now());
          setLast({ label, amount, sig: r.signatures[0] });
          toast.show(`Added ${nf(amount, 0)} ${label} to your wallet`);
        },
        onError: (e) => {
          if (e instanceof FaucetError && e.retryInS) {
            setUntil((u) => ({ ...u, [key]: Date.now() + e.retryInS! * 1000 }));
            setNow(Date.now());
          }
        },
        onSettled: () => widget.current?.reset(), // a Turnstile token verifies only once
      },
    );
  };

  if (env.cluster !== "devnet") {
    return (
      <Card className="mx-auto my-10 max-w-130">
        <EmptyState icon="wallet" title="Faucet is for devnet only">The test faucet is switched off on mainnet.</EmptyState>
      </Card>
    );
  }

  return (
    <div className="mx-auto w-full max-w-250">
      <div className="mb-5 flex items-center gap-4">
        <div className="grid size-20 shrink-0 place-items-center rounded-3xl border border-cardbd bg-s1">
          <FaucetArt size={64} />
        </div>
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight">Faucet</h1>
          <p className="mt-1 text-sm text-t2">Free test USDC and tokenized stocks on Solana devnet. They have no real value; use them to try swaps and rebalancing.</p>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] items-start gap-4 max-[900px]:grid-cols-1">
        <Card>
          <h2 className="mb-2 text-lg font-semibold">Test tokens</h2>
          {info.isPending ? (
            <SkeletonList rows={5} />
          ) : info.isError ? (
            <p className="py-6 text-center text-sm text-neg">Cannot reach the faucet right now. Try again in a moment.</p>
          ) : (
            <ul>
              {rows.map((r) => {
                const left = Math.max(0, Math.ceil(((until[r.key] ?? 0) - now) / 1000));
                const busy = claiming === r.key;
                const locked = left > 0;
                const disabled = busy || locked || claim.isPending || soldOut || !humanReady || missingKey;
                return (
                  <li key={r.key} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-hov">
                    <TokenLogo symbol={r.symbol} size={36} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <b className="font-semibold">{r.label}</b>
                      <small className="truncate text-xs text-t3">{r.name}</small>
                    </span>
                                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => submit(r.key, r.symbol, r.label, r.amount)}
                      className={cx(
                        "inline-flex h-9 min-w-36 shrink-0 px-3 items-center justify-center rounded-xl text-sm font-semibold tabular-nums transition active:scale-[.97] disabled:cursor-not-allowed disabled:active:scale-100",
                        locked ? "bg-s2 text-t3" : "bg-ac text-acink hover:opacity-90 disabled:bg-s2 disabled:text-t3 disabled:opacity-100",
                      )}
                    >
                      {busy ? "Minting…" : locked ? countdown(left) : soldOut ? "Sold out" : `Claim ${nf(r.amount, 0)} ${r.label}`}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <h2 className="text-lg font-semibold">Human check</h2>
            <p className="mt-1 text-[13px] text-t2">{needsCheck ? "Complete the check below to unlock the Claim buttons." : "Press Claim on any token."}</p>
            {needsCheck && siteKey && (
              <div className="mt-3">
                <Turnstile siteKey={siteKey} handle={widget} onToken={setToken} onError={setCheckError} />
                {checkError && <small className="mt-1 block text-neg">{checkError}</small>}
              </div>
            )}
            {missingKey && <p className="mt-3 text-[13px] text-neg">The human check is not configured on this site (NEXT_PUBLIC_TURNSTILE_SITE_KEY).</p>}
            {claim.isError && <p className="mt-3 text-[13px] text-neg">{claim.error.message}</p>}
            {last && !claim.isError && (
              <div className="mt-3 rounded-xl bg-field px-3.5 py-3 text-[13px]">
                <b className="text-pos">Done.</b> Minted {nf(last.amount, 0)} {last.label}.
                {last.sig && (
                  <a href={txUrl(last.sig)} target="_blank" rel="noreferrer" className="ml-2 text-ac hover:underline">
                    View transaction
                  </a>
                )}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold">Limits</h2>
            <ul className="mt-2 flex flex-col gap-1.5 text-[13px] text-t2">
              <li>Each token can be claimed once every {info.data ? Math.round(info.data.limits.walletCooldownS / 3600) : 24} hours per wallet.</li>
              <li>Up to {info.data?.limits.perIpPerDay ?? 30} claims per network per day.</li>
              {info.data && <li>{nf(Math.max(0, info.data.remainingToday), 0)} of {nf(info.data.limits.globalPerDay, 0)} daily claims left.</li>}
              <li>Wallets low on SOL also get a little for fees.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
