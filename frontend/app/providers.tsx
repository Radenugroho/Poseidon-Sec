"use client";

import type { ReactNode } from "react";
import { isPrivyConfigured } from "@/lib/privy-env";
import PrivySolanaProviders from "@/app/privy-solana-providers";
import SolanaOnlyProviders from "@/app/solana-only-providers";

export default function Providers({ children }: { children: ReactNode }) {
  if (isPrivyConfigured) {
    return <PrivySolanaProviders>{children}</PrivySolanaProviders>;
  }
  return <SolanaOnlyProviders>{children}</SolanaOnlyProviders>;
}
