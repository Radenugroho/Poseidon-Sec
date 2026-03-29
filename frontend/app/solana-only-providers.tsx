"use client";

import { SolanaProvider } from "@solana/react-hooks";
import type { SolanaClientConfig } from "@solana/client";
import type { ReactNode } from "react";

const solanaHooksConfig: SolanaClientConfig = {
  cluster: "devnet",
  rpc: "https://api.devnet.solana.com",
  websocket: "wss://api.devnet.solana.com",
};

export default function SolanaOnlyProviders({ children }: { children: ReactNode }) {
  return <SolanaProvider config={solanaHooksConfig}>{children}</SolanaProvider>;
}
