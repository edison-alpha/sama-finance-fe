import { placeOrder, type PlaceDeps, type PlacedOrder } from "@/modules/order/utils/place";
import { SLIPPAGE } from "@/modules/portfolio/utils/rebalance-engine";
import type { RebalancePlan } from "@/modules/portfolio/utils/plan";

/**
 * Turns the plan into real orders: each is one sealed order on the SAMA program. The orders come from the plan itself
 * (sells paired with buys, the rest through USDC), so what is signed is exactly what the review screen showed.
 * Orders are placed one after another, each with its own wallet signature.
 */
export async function submitRebalance(plan: RebalancePlan, deps: PlaceDeps, priceOf: (s: string) => number): Promise<PlacedOrder[]> {
  const orders = plan.orders;
  if (!orders.length) throw new Error("Nothing to trade: the mix is already at target.");
  const placed: PlacedOrder[] = [];
  for (const [i, o] of orders.entries()) {
    const pa = priceOf(o.from), pb = priceOf(o.to);
    if (!pa || !pb) throw new Error(`No price for ${!pa ? o.from : o.to}.`);
    deps.onStatus?.(`Order ${i + 1} of ${orders.length}: ${o.from} → ${o.to}`);
    try {
      placed.push(await placeOrder(deps, { from: o.from, to: o.to, amount: o.usd / pa, minReceive: (o.usd / pb) * (1 - SLIPPAGE) }));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      // Earlier orders are already sealed in their round, so say plainly what is done and what is not.
      throw new Error(i === 0 ? msg : `${i} of ${orders.length} orders were placed; order ${i + 1} (${o.from} → ${o.to}) failed: ${msg}`);
    }
  }
  return placed;
}
