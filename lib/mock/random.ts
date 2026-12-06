/** Seeded random numbers so fixture data is stable between renders and reloads. */
export function rng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function hash(input: string): number {
  let h = 7;
  for (const c of input) h = (h * 31 + c.charCodeAt(0)) % 2147483647;
  return h || 1;
}

/** A price series of `n` points that ends at `end` and moves by `changePct` over its length. */
export function series(seed: number, n: number, end: number, changePct: number, volatility: number): number[] {
  const r = rng(seed);
  const walk = [0];
  for (let i = 1; i < n; i++) walk.push(walk[i - 1]! + (r() - 0.5) * volatility);
  const L = Math.log(1 + changePct / 100);
  const drift = walk[n - 1]! - walk[0]!;
  return walk.map((x, i) => end * Math.exp(x - walk[0]! - (drift * i) / (n - 1) + (L * i) / (n - 1) - L));
}
