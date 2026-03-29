"use client";

import { AppTopBar, type AppTopBarTab } from "@/components/AppTopBar";
import { AuditReportClient } from "@/components/AuditReportClient";
import Link from "next/link";

type AuditReportPageClientProps = {
  auditId: string;
  idLabel: string;
  basePath: string;
};

export function AuditReportPageClient({
  auditId,
  idLabel,
  basePath,
}: AuditReportPageClientProps) {
  const tabs: AppTopBarTab[] = [
    { id: "audit-summary", label: "Overview", href: `${basePath}#audit-summary` },
    {
      id: "audit-findings",
      label: "Findings",
      href: `${basePath}#audit-findings`,
      activeWhenHashPrefix: "#finding-",
    },
  ];

  return (
    <>
      <AppTopBar
        title="Audit report"
        description={`ID ${idLabel}`}
        tabs={tabs}
      >
        <Link
          href="/audits"
          className="rounded-lg border border-poseidon-border bg-poseidon-surface-elevated px-3 py-2 text-sm font-medium text-poseidon-text transition hover:border-poseidon-accent/40 hover:text-poseidon-accent"
        >
          Back to history
        </Link>
      </AppTopBar>
      <AuditReportClient auditId={auditId} />
    </>
  );
}
