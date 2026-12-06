import { hash, rng } from "@/lib/mock/random";

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

/** A stable, Solana-looking transaction signature for a fixture. Live mode shows the real signature. */
export function mockSignature(seed: string): string {
  const r = rng(hash(seed));
  let out = "";
  for (let i = 0; i < 20; i++) out += B58[Math.floor(r() * B58.length)];
  return `${out.slice(0, 6)}…${out.slice(-6)}`;
}
