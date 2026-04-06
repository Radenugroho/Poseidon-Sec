"use client";

import dynamic from "next/dynamic";

const AuditsHistoryClient = dynamic(
  () =>
    import("@/components/AuditsHistoryClient").then((mod) => ({
      default: mod.AuditsHistoryClient,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="mt-10 h-32 animate-pulse rounded-xl border border-poseidon-border bg-poseidon-surface/50" />
    ),
  },
);

export function AuditsHistoryGate() {
  return <AuditsHistoryClient />;
}
