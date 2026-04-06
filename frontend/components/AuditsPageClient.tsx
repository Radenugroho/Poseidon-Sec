"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { AppTopBar } from "@/components/AppTopBar";
import { AuditMethodologyDisclosure } from "@/components/AuditMethodologyDisclosure";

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
        description="Teal banner below explains risk bands (A–C) and methodology. Each row shows band + finding mix. Data stays in this browser only (demo)."
        showSearch
        searchPlaceholder="Filter by project, stack, band, or severity…"
        searchValue={query}
        onSearchChange={setQuery}
      />
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-2 sm:px-6 sm:pb-14 sm:pt-4">
        <AuditMethodologyDisclosure />
        <AuditsHistoryClient filterQuery={query} />
      </div>
    </>
  );
}
