import { placeOrder, type PlaceDeps, type PlacedOrder } from "@/modules/order/utils/place";
import { rebalanceInfo, type RebalancePlan } from "@/modules/portfolio/utils/plan";
import { noPairStats } from "@/modules/market/constants/pairs";

const SLIPPAGE = 0.01;

/**
 * Turns the plan into real orders: each sell is paired with a buy (as the screen shows), and every pair is one sealed
 * order on the SAMA program. Pairs are placed one after another, each with its own wallet signature.
 */
export async function submitRebalance(plan: RebalancePlan, deps: PlaceDeps, priceOf: (s: string) => number): Promise<PlacedOrder[]> {
  const pairs = rebalanceInfo(plan, noPairStats).pairs;
  if (!pairs.length) throw new Error("Nothing to trade: the mix is already at target.");
  const placed: PlacedOrder[] = [];
  for (const [i, p] of pairs.entries()) {
    const pa = priceOf(p.a), pb = priceOf(p.b);
    if (!pa || !pb) throw new Error(`No price for ${!pa ? p.a : p.b}.`);
    deps.onStatus?.(`Trade ${i + 1} of ${pairs.length}: ${p.a} → ${p.b}`);
    placed.push(await placeOrder(deps, { from: p.a, to: p.b, amount: p.usd / pa, minReceive: (p.usd / pb) * (1 - SLIPPAGE) }));
  }
  return placed;
}
