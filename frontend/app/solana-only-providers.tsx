"use client";

import { SolanaClientRoot } from "@/components/solana-client-root";
import type { ReactNode } from "react";

export default function SolanaOnlyProviders({ children }: { children: ReactNode }) {
  return <SolanaClientRoot>{children}</SolanaClientRoot>;
}
