import { onGet } from "@/services/api";
import type { LiveAsset } from "@/modules/assets/types/asset";
import { address } from "@solana/kit";
import { NO_SOL } from "@/lib/tx-error";
import { buildOrderTx, confirm, findAta, rpc, toAtoms } from "./build";
import { getWindow, postUserOrder } from "./bot-api";

export type PlaceDeps = {
  address: string;
  signAndSend: (tx: Uint8Array) => Promise<string>;
  bySymbol: Record<string, LiveAsset>;
  onStatus?: (text: string) => void;
};

export type PlacedOrder = { order: string; signature: string; round: number; closesAtSec: number; from: string; to: string; amount: number; minReceive: number; receiveAtoms: string; toDecimals: number };

let programId: string | null = null;
async function getProgramId(): Promise<string> {
  if (!programId) programId = (await onGet<{ program_id: string }>("/config")).data.program_id;
  return programId;
}

/** Waits for an open round with at least 14 s left, so the order, the counter side and the seal all fit inside it. */
async function openRound(deps: PlaceDeps): Promise<number> {
  const t0 = Date.now();
  for (;;) {
    const w = await getWindow();
    if (w.paused) throw new Error("SAMA is paused right now.");
    if (w.open && w.closes_in_s >= 14 && w.batch_no != null) return w.batch_no;
    if (Date.now() - t0 > 120_000) throw new Error("No round opened in time. Try again.");
    deps.onStatus?.(w.phase === "open" ? "Waiting for the next round…" : "Round is settling. Next one opens shortly…");
    await new Promise((r) => setTimeout(r, 2500));
  }
}

/** An order creates its own accounts (rent) and pays a fee, so check the wallet holds enough SOL before asking it to sign. */
const MIN_FEE_LAMPORTS = 10_000_000n;
async function requireFeeSol(owner: string): Promise<void> {
  const have = await rpc.getBalance(address(owner)).send().then((r) => r.value, () => null);
  if (have != null && have < MIN_FEE_LAMPORTS) throw new Error(NO_SOL);
}

/** Places one real order on the SAMA program: wait for a round, one wallet signature, confirm, then hand the sealed details to the matcher. */
export async function placeOrder(deps: PlaceDeps, o: { from: string; to: string; amount: number; minReceive: number }): Promise<PlacedOrder> {
  const sell = deps.bySymbol[o.from], buy = deps.bySymbol[o.to];
  if (!sell || !buy) throw new Error("Unknown token.");
  const w0 = await getWindow();
  if (!w0.tradable.includes(sell.symbol) || !buy.symbol || !w0.tradable.includes(buy.symbol)) throw new Error(`${!w0.tradable.includes(sell.symbol) ? sell.label : buy.label} is not enabled for trading yet.`);
  await requireFeeSol(deps.address);
  // The program rejects an order bigger than the token account's balance (NotApproved), so check first.
  const sellAta = await findAta(deps.address, sell);
  const balRes = await rpc.getTokenAccountBalance(sellAta).send().then((r) => r.value, () => null);
  const bal = Number(balRes?.uiAmountString ?? 0);
  console.info("[SAMA place]", { sell: sell.symbol, mint: sell.mint, program: sell.tokenProgram, decimals: sell.decimals, sellAta, balanceAtoms: balRes?.amount, sellAtoms: toAtoms(o.amount, sell.decimals).toString(), amount: o.amount });
  if (bal <= 0) throw new Error(`You have no ${sell.label} in this wallet to sell.`);
  if (o.amount > bal) {
    if (o.amount > bal * 1.02) throw new Error(`Not enough ${sell.label}: you hold ${bal}, the order needs ${o.amount}.`);
    o = { ...o, amount: bal }; // plan was priced slightly above the real balance; sell what is there
  }
  // The program checks atoms, not the on-screen amount: never ask to sell more atoms than the token account holds.
  // Stocks carry a "scaled UI amount": the on-screen balance is the raw balance times a multiplier (MSFTx is about 1.006),
  // so raw atoms = screen amount / multiplier. Treating the screen amount as atoms asks for more than the account holds.
  const rawBal = balRes?.amount ? BigInt(balRes.amount) : null;
  const multiplier = rawBal && rawBal > 0n && bal > 0 ? bal / (Number(rawBal) / 10 ** sell.decimals) : 1;
  let sellAtoms = toAtoms(o.amount / (multiplier > 0 ? multiplier : 1), sell.decimals);
  if (rawBal != null && sellAtoms > rawBal) sellAtoms = rawBal;
  const [pid, round] = await Promise.all([getProgramId(), openRound(deps)]);
  deps.onStatus?.("Confirm in your wallet…");
  const built = await buildOrderTx({
    programId: pid, owner: deps.address, sell, buy, sellAmount: o.amount, sellAtoms, minReceive: o.minReceive, batchNo: round, expiresAtSec: Math.floor(Date.now() / 1000) + 1800,
  });
  const signature = await deps.signAndSend(built.tx);
  deps.onStatus?.("Order sent. Confirming on Solana…");
  await confirm(signature);
  deps.onStatus?.("Matching your order…");
  const reply = await postUserOrder({ owner: deps.address, order: built.order, nonce: String(built.nonce), sell_mint: sell.mint, buy_mint: buy.mint, sell_amount: String(built.sellAtoms), min_receive: String(built.minReceiveAtoms), salt: built.salt });
  return { order: built.order, signature, round: reply.round, closesAtSec: reply.closes_at, from: o.from, to: o.to, amount: o.amount, minReceive: o.minReceive, receiveAtoms: reply.counter_receive, toDecimals: buy.decimals };
}
