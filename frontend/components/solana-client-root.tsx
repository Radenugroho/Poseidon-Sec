"use client";

import {
  createDefaultClient,
  injected,
  type SolanaClient,
  watchWalletStandardConnectors,
  type WalletConnector,
} from "@solana/client";
import { SolanaProvider } from "@solana/react-hooks";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Shared devnet RPC settings for SolanaProvider + Privy. */
export const SOLANA_DEVNET_CONFIG = {
  cluster: "devnet" as const,
  rpc: "https://api.devnet.solana.com",
  websocket: "wss://api.devnet.solana.com",
};

/**
 * Wallet Standard wallets can register after the first React frame. Merge live
 * discovery with an `injected()` fallback so "first available wallet" still works.
 */
function mergeWalletConnectors(discovered: readonly WalletConnector[]): WalletConnector[] {
  const byId = new Map<string, WalletConnector>();
  for (const c of discovered) {
    if (!byId.has(c.id)) byId.set(c.id, c);
  }
  if (byId.size === 0) {
    const inj = injected();
    byId.set(inj.id, inj);
  }
  return [...byId.values()].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
  );
}

/**
 * Next.js SSR runs before `window` exists; the initial client uses an empty
 * connector list. We subscribe to Wallet Standard register/unregister and
 * rebuild the client whenever the wallet set changes (unless already connected
 * or connecting, to avoid breaking an in-flight approval).
 */
export function SolanaClientRoot({ children }: { children: ReactNode }) {
  const lastConnectorSignatureRef = useRef("");
  const [client, setClient] = useState<SolanaClient>(() => {
    return createDefaultClient({
      ...SOLANA_DEVNET_CONFIG,
      walletConnectors: [],
    });
  });

  useEffect(() => {
    let cancelled = false;

    const replaceClient = (discovered: readonly WalletConnector[]) => {
      if (cancelled) return;
      const walletConnectors = mergeWalletConnectors(discovered);
      const signature = walletConnectors.map((connector) => connector.id).join("|");

      setClient((prev) => {
        const walletState = prev.store.getState().wallet;
        if (
          walletState.status === "connected" ||
          walletState.status === "connecting" ||
          lastConnectorSignatureRef.current === signature
        ) {
          return prev;
        }

        lastConnectorSignatureRef.current = signature;

        return createDefaultClient({
          ...SOLANA_DEVNET_CONFIG,
          walletConnectors,
        });
      });
    };

    const unwatch = watchWalletStandardConnectors((list) => {
      replaceClient(list);
    });

    return () => {
      cancelled = true;
      unwatch();
    };
  }, []);

  useEffect(() => {
    return () => {
      client.destroy();
    };
  }, [client]);

  return <SolanaProvider client={client}>{children}</SolanaProvider>;
}
