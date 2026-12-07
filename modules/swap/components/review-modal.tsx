"use client";

import { describeTxError } from "@/lib/tx-error";
import { useState } from "react";
import { Icon } from "@/components/icons/icon";
import { useMatch } from "@/modules/match/components/match-provider";
import { useToast } from "@/components/shell/toast-provider";
import { TokenLogo } from "@/components/token/token-logo";
import { Button } from "@/components/ui/button";
import { KeyValue } from "@/components/ui/key-value";
import { TitledModal, WaitState, useDismiss } from "@/components/ui/modal";
import { nf, tokenAmountPrecise } from "@/lib/format";
import { PRICE_GUARD_PCT } from "@/modules/swap/constants/swap";
import { FEE_RATE, tokenLabel } from "@/modules/swap/utils/quote";
import { useSession } from "@/components/wallet/session-context";
import { useAssets } from "@/modules/assets/components/assets-provider";
import { submitOrder } from "@/modules/swap/utils/submit-order";
import type { Quote } from "@/modules/swap/types/swap";

/** One read-only amount row, as on the swap form but fixed. */
function Row({ label, symbol, amount }: { label: string; symbol: string; amount: string }) {
  return (
    <div className="rounded-[20px] bg-field px-4 py-3.5">
      <div className="text-sm text-t2">{label}</div>
      <div className="mt-1.5 flex items-center justify-between gap-3">
        <b className="text-[28px] leading-none font-semibold tracking-tight tabular-nums">{amount}</b>
        <span className="flex h-11 items-center gap-2 rounded-[22px] bg-s2 pr-3 pl-1.5 text-[17px] font-semibold">
          <TokenLogo symbol={symbol} size={30} />
          {tokenLabel(symbol)}
        </span>
      </div>
    </div>
  );
}

/** Review sheet and wallet prompt in one dialog. Once the wallet has signed, the order moves to the matching button. */
export function ReviewModal({ quote, onClose }: { quote: Quote; onClose: () => void }) {
  const [signing, setSigning] = useState(false);
  return (
    <TitledModal title="Review swap" onClose={onClose} locked={signing}>
      <ReviewBody quote={quote} signing={signing} setSigning={setSigning} />
    </TitledModal>
  );
}

function ReviewBody({ quote, signing, setSigning }: { quote: Quote; signing: boolean; setSigning: (v: boolean) => void }) {
  const toast = useToast();
  const match = useMatch();
  const dismiss = useDismiss();
  const { address, signAndSend } = useSession();
  const { bySymbol } = useAssets();
  const [status, setStatus] = useState("");
  const route = quote.pair.status === "none" ? "Open matching" : `Circle ${quote.from} · ${quote.to}`;

  async function sign() {
    setSigning(true);
    try {
      if (!address) throw new Error("Connect your wallet first.");
      const placed = await submitOrder(quote, { address, signAndSend, bySymbol, onStatus: setStatus });
      match.start({
        kind: "swap",
        from: quote.from,
        to: quote.to,
        amount: quote.sell,
        minReceive: quote.minReceive,
        rate: quote.rate,
        priceTo: quote.usd / (quote.sell * quote.rate) || 0,
        circleName: `${quote.from} · ${quote.to}`,
        circleId: [quote.from, quote.to].sort().join("-").toLowerCase(),
      }, { placed: [placed] });
      setSigning(false);
      dismiss();
    } catch (e) {
      toast.show(describeTxError(e), { error: true });
      setSigning(false);
    }
  }

  if (signing) return <WaitState title="Confirm in your wallet…" hint={status || `Signing ${nf(quote.sell, 2)} ${tokenLabel(quote.from)} for ${tokenLabel(quote.to)}`} />;

  return (
    <>
      <Row label="You pay" symbol={quote.from} amount={tokenAmountPrecise(quote.sell, quote.from)} />
      <div className="relative z-1 -my-3 flex justify-center" aria-hidden="true">
        <span className="grid size-9 place-items-center rounded-xl border-4 border-s1 bg-s2">
          <Icon name="chev-down" size={18} />
        </span>
      </div>
      <Row label="You get about" symbol={quote.to} amount={tokenAmountPrecise(quote.receive, quote.to)} />
      <div className="my-3.5">
        <KeyValue label="Minimum received">
          {tokenAmountPrecise(quote.minReceive, quote.to)} {tokenLabel(quote.to)}
        </KeyValue>
        <KeyValue label="Route">{route}</KeyValue>
        <KeyValue label="Round">Settles when the current round closes</KeyValue>
        <KeyValue label="Price guard">Max {PRICE_GUARD_PCT.toFixed(1)}% from the reference price</KeyValue>
        <KeyValue label="SAMA fee">{(FEE_RATE * 100).toFixed(2)}% on the matched part only</KeyValue>
      </div>
      <Button variant="primary" wide onClick={sign}>
        Sign and swap
      </Button>
      <p className="mt-2.5 text-center text-[13px] text-t3">One signature seals the order on Solana devnet. Nothing leaves your wallet until the ring settles.</p>
    </>
  );
}
