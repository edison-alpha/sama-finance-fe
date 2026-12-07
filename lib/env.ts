/**
 * Public configuration, read once. Each NEXT_PUBLIC_* variable is referenced as a literal so Next inlines it into
 * the browser bundle. See .env.example for what each one means.
 */
export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "",
  rpcUrl: process.env.NEXT_PUBLIC_RPC_URL ?? "https://api.mainnet-beta.solana.com",
  cluster: (process.env.NEXT_PUBLIC_CLUSTER ?? "mainnet-beta") as "mainnet-beta" | "devnet",
  privyAppId: process.env.NEXT_PUBLIC_PRIVY_APP_ID ?? "",
  privyClientId: process.env.NEXT_PUBLIC_PRIVY_CLIENT_ID || undefined,
  /** Cloudflare Turnstile site key (public by design). Empty hides the widget; the faucet then only works if the server skips the check. */
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
} as const;

/** WebSocket endpoint derived from the HTTP RPC URL. */
/** The HTTP RPC may be SAMA's own proxy, which has no WebSocket side, so the subscription endpoint can be set apart (`NEXT_PUBLIC_RPC_WS_URL`). */
export const rpcWsUrl = (): string => process.env.NEXT_PUBLIC_RPC_WS_URL || (env.rpcUrl.includes("/v1/bot/rpc") ? "wss://api.devnet.solana.com" : env.rpcUrl.replace(/^http/, "ws"));
