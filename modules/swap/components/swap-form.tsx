"use client";

import { useState } from "react";
import { JobCta, useJob } from "@/modules/match/components/job-cta";
import { Cta, Note, type CtaTone } from "@/modules/trade/components/cta";
import { PaneTabs } from "@/modules/trade/components/pane-tabs";
import { DetailsToggle } from "@/components/ui/detail-row";
import { useSession } from "@/components/wallet/session-context";
import { compactAmount, money, nf } from "@/lib/format";
import { BATCH_MINUTES } from "@/modules/swap/constants/swap";
import { FEE_RATE, tokenLabel } from "@/modules/swap/utils/quote";
import type { Asset, Quote, SwapMode } from "@/modules/swap/types/swap";
import { AmountBox, FlipButton } from "@/modules/swap/components/amount-box";
import { ReviewModal } from "@/modules/swap/components/review-modal";
import { SwapDetails } from "@/modules/swap/components/swap-details";
import { TokenPicker } from "@/modules/swap/components/token-picker";

type Side = "from" | "to";

type Props = {
  assets: Asset[];
  quote: Quote;
  balance: (symbol: string) => number;
  /** Text in the "sell" field and the "receive" field, already formatted for editing. */
  sellText: string;
  receiveText: string;
  detailsOpen: boolean;
  onToggleDetails: () => void;
  liveColumnHidden: boolean;
  onToggleLiveColumn: () => void;
  onEdit: (mode: SwapMode, value: string) => void;
  onMax: () => void;
  onFlip: () => void;
  onPickToken: (side: Side, symbol: string) => void;
  now: number;
};

const priceOf = (assets: Asset[], symbol: string): number => assets.find((a) => a.symbol === symbol)?.price ?? 0;

/** The order pane: sell box, receive box, rate, details, and the one call to action. */
export function SwapForm({ assets, quote, balance, sellText, receiveText, detailsOpen, onToggleDetails, liveColumnHidden, onToggleLiveColumn, onEdit, onMax, onFlip, onPickToken, now }: Props) {
  const { ready, address, signIn } = useSession();
  const job = useJob("swap");
  const [picker, setPicker] = useState<Side | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [inverted, setInverted] = useState(false);

  const { from, to } = quote;
  const overBalance = quote.error.startsWith("Not enough");
  const rateText = inverted ? `1 ${tokenLabel(to)} = ${compactAmount(1 / quote.rate)} ${tokenLabel(from)}` : `1 ${tokenLabel(from)} = ${compactAmount(quote.rate)} ${tokenLabel(to)}`;
  const connected = ready && !!address;

  const cta: { label: string; tone: CtaTone; disabled: boolean; onClick?: () => void } = !connected
    ? { label: ready ? "Connect wallet" : "Loading…", tone: "primary", disabled: !ready, onClick: signIn }
    : quote.error
      ? { label: quote.error, tone: overBalance ? "bad" : "off", disabled: true }
      : { label: "Sign and swap", tone: "primary", disabled: false, onClick: () => setReviewing(true) };

  const note = !connected ? (
    "Connect a Solana wallet to swap."
  ) : !quote.error ? (
    `One signature. Whatever isn't matched within ${BATCH_MINUTES} minutes swaps via Jupiter, never below ${compactAmount(quote.minReceive)} ${tokenLabel(to)}.`
  ) : overBalance ? (
    <>
      You have {nf(balance(from), 2)} {tokenLabel(from)}.{" "}
      <button type="button" onClick={onMax}>
        Use max
      </button>
    </>
  ) : from === to ? (
    "Pick two different tokens."
  ) : (
    "Type an amount or tap Max."
  );

  return (
    <>
      <PaneTabs current="swap" columnHidden={liveColumnHidden} onToggleColumn={onToggleLiveColumn} />

      <AmountBox title="You sell" symbol={from} balance={balance(from)} value={sellText} onChange={(v) => onEdit("in", v)} onPickToken={() => setPicker("from")} onMax={onMax} invalid={overBalance} inputLabel="Amount to sell" hint={quote.sell > 0 ? money(quote.usd) : ""} />
      <AmountBox receive title="You receive" symbol={to} balance={balance(to)} value={receiveText} onChange={(v) => onEdit("out", v)} onPickToken={() => setPicker("to")} inputLabel="Amount to receive" hint={quote.receive > 0 ? `≈ ${money(quote.receive * priceOf(assets, to))} · after ${(FEE_RATE * 100).toFixed(1)}% fee` : ""}>
        <FlipButton onClick={onFlip} />
      </AmountBox>

      <div className="flex items-center justify-between gap-2.5 px-1.5 pt-4 pb-1.5 text-sm font-medium">
        <button type="button" onClick={() => setInverted((v) => !v)}>
          {rateText}
        </button>
        <DetailsToggle open={detailsOpen} onToggle={onToggleDetails} />
      </div>
      <SwapDetails quote={quote} open={detailsOpen} now={now} />

      {job ? (
        <JobCta job={job} />
      ) : (
        <>
          <Cta tone={cta.tone} disabled={cta.disabled} onClick={cta.onClick}>
            {cta.label}
          </Cta>
          <Note>{note}</Note>
        </>
      )}

      {picker && (
        <TokenPicker
          title={picker === "from" ? "You pay with" : "You get"}
          assets={assets}
          current={picker === "from" ? from : to}
          balance={balance}
          onClose={() => setPicker(null)}
          onPick={(symbol) => onPickToken(picker, symbol)}
        />
      )}
      {reviewing && <ReviewModal quote={quote} onClose={() => setReviewing(false)} />}
    </>
  );
}

