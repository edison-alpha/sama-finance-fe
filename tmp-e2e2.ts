import { generateKeyPair, getAddressFromPublicKey, getTransactionDecoder, signTransaction, getBase64EncodedWireTransaction, getSignatureFromTransaction } from "@solana/kit";
import { placeOrder } from "./modules/order/utils/place";
import { rpc, findAta } from "./modules/order/utils/build";
const API = "https://api.samafi.xyz";
const j = await (await fetch(`${API}/v1/assets`)).json();
const as = j.data;
const by: any = {};
for (const a of as) by[a.symbol] = { symbol: a.symbol, label: a.label, mint: a.mint, decimals: a.decimals, tokenProgram: a.token_program, price: Number(a.price) };
const pick = [as.filter((a: any) => a.issuer === "ondo")[7].symbol, as.filter((a: any) => a.issuer === "xstocks")[60].symbol];
for (const target of pick) {
  const kp = await generateKeyPair(); const me = await getAddressFromPublicKey(kp.publicKey);
  await fetch(`${API}/v1/faucet`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ address: me, symbols: ["USDC"] }) }).then((r) => r.json());
  const bal = async (s: string) => (await rpc.getTokenAccountBalance(await findAta(me, by[s])).send().catch(() => null))?.value.uiAmountString ?? "0";
  const amt = 100, minR = (amt / by[target].price) * 0.5;
  console.log("swap USDC ->", target, "price", by[target].price);
  const placed = await placeOrder({ address: me, bySymbol: by, onStatus: () => {}, signAndSend: async (bytes) => { const signed = await signTransaction([kp], getTransactionDecoder().decode(bytes)); await rpc.sendTransaction(getBase64EncodedWireTransaction(signed), { encoding: "base64" }).send(); return getSignatureFromTransaction(signed); } }, { from: "USDC", to: target, amount: amt, minReceive: minR }).catch((e) => { console.log("ERR", e.message); return null; });
  if (!placed) continue;
  for (let k = 0; k < 30; k++) { await new Promise((r) => setTimeout(r, 4000)); const o = (await (await fetch(`${API}/v1/idx/orders?pks=${placed.order}`)).json()).data.items[0]; if (o.status === "filled") { console.log("  filled; got", await bal(target), target, "usdc left", await bal("USDC")); break; } if (k === 29) console.log("  not filled", o.status, o.batch_state); }
}
