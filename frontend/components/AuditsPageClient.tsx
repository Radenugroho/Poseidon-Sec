"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { AppTopBar } from "@/components/AppTopBar";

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

export function AuditsPageClient() {
  const [query, setQuery] = useState("");

  return (
    <>
      <AppTopBar
        title="History"
        description="Scans stored in this browser (mock milestone)."
        showSearch
        searchPlaceholder="Filter by project or stack…"
        searchValue={query}
        onSearchChange={setQuery}
      />
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-2 sm:px-6 sm:pb-14 sm:pt-4">
        <AuditsHistoryClient filterQuery={query} />
      </div>
    </>
  );
}
