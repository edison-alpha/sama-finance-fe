import { env } from "@/lib/env";
import type { RebalancePlan } from "@/modules/portfolio/utils/plan";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Signs the rebalance once for every trade. Live mode builds one `place_order` per leg with @sama/sdk and has the
 * wallet sign them together; the SDK does not exist yet, so live mode fails loudly instead of pretending.
 */
export async function submitRebalance(_plan: RebalancePlan): Promise<void> {
  if (env.mock) {
    await wait(1400);
    return;
  }
  throw new Error("Placing orders needs @sama/sdk and the program, which are not connected yet.");
}
