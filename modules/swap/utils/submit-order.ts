import { env } from "@/lib/env";
import type { Quote } from "@/modules/swap/types/swap";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type SubmittedOrder = { id: string; signature: string | null };

/**
 * Places the order. Live mode builds `place_order` with @sama/sdk, has the wallet sign once, then posts the sealed
 * details to the API (PRD section 7.1). The SDK does not exist yet, so live mode fails loudly instead of pretending.
 */
export async function submitOrder(_quote: Quote): Promise<SubmittedOrder> {
  if (env.mock) {
    await wait(1400);
    return { id: "mock-order", signature: null };
  }
  throw new Error("Placing orders needs @sama/sdk and the program, which are not connected yet.");
}
