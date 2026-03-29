"use client";

import { PrivyProvider } from "@privy-io/react-auth";
import { toSolanaWalletConnectors } from "@privy-io/react-auth/solana";
import { SolanaProvider } from "@solana/react-hooks";
import type { SolanaClientConfig } from "@solana/client";
import { createSolanaRpc, createSolanaRpcSubscriptions } from "@solana/kit";
import type { ReactNode } from "react";
import { getPrivyAppId } from "@/lib/privy-env";

const solanaHooksConfig: SolanaClientConfig = {
  cluster: "devnet",
  rpc: "https://api.devnet.solana.com",
  websocket: "wss://api.devnet.solana.com",
};

const devnetRpc = createSolanaRpc("https://api.devnet.solana.com");
const devnetSubs = createSolanaRpcSubscriptions("wss://api.devnet.solana.com");

export default function PrivySolanaProviders({ children }: { children: ReactNode }) {
  const appId = getPrivyAppId();

  return (
    <PrivyProvider
      appId={appId}
      config={{
        solana: {
          rpcs: {
            "solana:devnet": {
              rpc: devnetRpc,
              rpcSubscriptions: devnetSubs,
            },
          },
        },
        appearance: {
          theme: "dark",
          accentColor: "#00f5e4",
          walletChainType: "solana-only",
        },
        loginMethods: ["google", "github", "wallet"],
        externalWallets: {
          solana: {
            connectors: toSolanaWalletConnectors(),
          },
        },
        embeddedWallets: {
          solana: {
            createOnLogin: "all-users",
          },
        },
      }}
    >
      <SolanaProvider config={solanaHooksConfig}>{children}</SolanaProvider>
    </PrivyProvider>
  );
}
