"use client";

import { PrivyProvider, usePrivy } from "@privy-io/react-auth";
import { toSolanaWalletConnectors, useSignAndSendTransaction, useWallets } from "@privy-io/react-auth/solana";
import { createSolanaRpc, createSolanaRpcSubscriptions } from "@solana/kit";
import { useMemo, useState } from "react";
import { env, rpcWsUrl } from "@/lib/env";
import { SOLANA_CHAIN, toBase58 } from "@/lib/solana";
import { useTheme } from "@/components/shell/theme-provider";
import { SessionContext, type SessionState } from "@/components/wallet/session-context";

const solanaConnectors = toSolanaWalletConnectors();
const rpcs = {
  "solana:mainnet": { rpc: createSolanaRpc(env.rpcUrl), rpcSubscriptions: createSolanaRpcSubscriptions(rpcWsUrl()) },
} as const;


/**
 * Sign-in through Privy, Solana only: email users get an embedded Solana wallet, others connect Phantom, Solflare
 * or Backpack. Loaded lazily (see session-provider.tsx) so the Privy SDK stays out of routes that need no session.
 */
export function PrivySession({ children }: { children: React.ReactNode }) {
  const { dark } = useTheme();

  if (!env.privyAppId) return <FallbackSession>{children}</FallbackSession>;

  return (
    <PrivyProvider
      appId={env.privyAppId}
      clientId={env.privyClientId}
      config={{
        appearance: { theme: dark ? "dark" : "light", accentColor: "#ff7a4a", walletChainType: "solana-only", logo: "/sama-brand-logo-ORI.svg" },
        loginMethods: ["email", "wallet"],
        embeddedWallets: { solana: { createOnLogin: "users-without-wallets" } },
        externalWallets: { solana: { connectors: solanaConnectors } },
        solana: { rpcs },
      }}
    >
      <Bridge>{children}</Bridge>
    </PrivyProvider>
  );
}

function Bridge({ children }: { children: React.ReactNode }) {
  const { ready, authenticated, login, logout } = usePrivy();
  const { ready: walletsReady, wallets } = useWallets();
  const { signAndSendTransaction } = useSignAndSendTransaction();

  const wallet = authenticated ? (wallets[0] ?? null) : null;
  const address = wallet?.address ?? null;

  const value = useMemo<SessionState>(
    () => ({
      ready: ready && walletsReady,
      address,
      walletName: wallet?.standardWallet.name ?? null,
      signIn: () => login(),
      signOut: () => void logout(),
      signAndSend: async (transaction) => {
        if (!wallet) throw new Error("Connect your wallet first.");
        const { signature } = await signAndSendTransaction({ transaction, wallet, chain: SOLANA_CHAIN });
        return toBase58(signature);
      },
      error: null,
    }),
    [ready, walletsReady, address, wallet, login, logout, signAndSendTransaction],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

/** Demo wallet shown in mock mode (the same sample address as the design demo). Never a real account. */
const DEMO_ADDRESS = "7xKpRz2mVq8NwYbT4cLdHs9eUjF6aGn3fQe";

/**
 * Used when no Privy app id is configured. In mock mode it offers a sample wallet so every screen can be explored;
 * otherwise sign-in is reported as not configured.
 */
function FallbackSession({ children }: { children: React.ReactNode }) {
  const [connected, setConnected] = useState(env.mock);
  const value = useMemo<SessionState>(
    () => ({
      ready: true,
      address: connected ? DEMO_ADDRESS : null,
      walletName: connected ? "Phantom" : null,
      signIn: () => setConnected(env.mock),
      signOut: () => setConnected(false),
      signAndSend: async () => {
        throw new Error("Signing is unavailable without a Privy app id (NEXT_PUBLIC_PRIVY_APP_ID).");
      },
      error: env.mock ? null : "Sign-in is not configured.",
    }),
    [connected],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
