"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { getStoredAudit } from "@/lib/audits-store";
import {
  buildMockReportForScan,
  getStaticSampleReport,
  SAMPLE_AUDIT_ID,
  type AuditReport,
  type Severity,
} from "@/lib/mock-audit";

function severityClassName(s: Severity): string {
  const map: Record<Severity, string> = {
    critical: "poseidon-severity poseidon-severity--critical",
    high: "poseidon-severity poseidon-severity--high",
    medium: "poseidon-severity poseidon-severity--medium",
    low: "poseidon-severity poseidon-severity--low",
    info: "poseidon-severity poseidon-severity--info",
  };
  return map[s];
}

function subscribeNothing() {
  return () => {};
}

export function AuditReportClient({ auditId }: { auditId: string }) {
  const isClient = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );

  const isSample = auditId === SAMPLE_AUDIT_ID;

  let report: AuditReport | null | undefined;
  if (isSample) {
    report = getStaticSampleReport();
  } else if (!isClient) {
    report = undefined;
  } else {
    const stored = getStoredAudit(auditId);
    report = stored
      ? buildMockReportForScan({
          id: stored.id,
          title: stored.title,
          stack: stored.stack,
        })
      : null;
  }

  if (report === undefined) {
    return (
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-2 sm:px-6 sm:pb-16 sm:pt-4">
        <div className="h-64 animate-pulse rounded-xl border border-poseidon-border bg-poseidon-surface/50" />
      </div>
    );
  }

  if (report === null) {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-20 pt-2 text-center sm:px-6 sm:pt-4">
        <h1 className="font-display text-2xl font-semibold text-poseidon-text">
          Report not found
        </h1>
        <p className="mt-3 text-poseidon-muted">
          This audit id is not in your history and is not the sample report.
        </p>
        <Link
          href="/audits"
          className="mt-8 inline-block text-sm font-semibold text-poseidon-accent underline-offset-4 hover:underline"
        >
          Back to history
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-2 sm:px-6 sm:pb-14 sm:pt-4">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_200px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_220px]">
        <div className="min-w-0 max-w-4xl lg:max-w-none">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-poseidon-text sm:text-4xl">
                {report.projectTitle}
              </h2>
              <p className="mt-2 font-mono text-xs text-poseidon-muted sm:text-sm">
                {report.id}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2 text-sm">
              <span className="rounded-full bg-poseidon-accent-dim px-3 py-1 font-mono text-xs font-medium capitalize text-poseidon-accent ring-1 ring-poseidon-accent/30">
                {report.stack}
              </span>
              <span className="font-mono text-xs text-poseidon-muted">
                {new Date(report.completedAt).toLocaleString()}
              </span>
            </div>
          </div>

          <div
            id="audit-summary"
            className="scroll-mt-36 mt-10 rounded-2xl border border-l-4 border-poseidon-border border-l-poseidon-accent bg-poseidon-surface/80 p-6 sm:p-8"
          >
            <h3 className="font-display text-lg font-semibold text-poseidon-text">
              Summary
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-poseidon-muted">
              {report.summary}
            </p>
          </div>

          <section
            id="audit-findings"
            className="scroll-mt-36 mt-12"
            aria-labelledby="findings-heading"
          >
            <h2
              id="findings-heading"
              className="font-display text-2xl font-semibold tracking-tight text-poseidon-text"
            >
              Findings ({report.findings.length})
            </h2>
            <ul className="mt-6 space-y-6">
              {report.findings.map((f) => (
                <li
                  key={f.id}
                  id={`finding-${f.id}`}
                  className="scroll-mt-36 rounded-2xl border border-poseidon-border border-l-4 border-l-poseidon-accent/50 bg-poseidon-surface-elevated/35 p-6"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs text-poseidon-muted">
                      {f.id}
                    </span>
                    <span className={severityClassName(f.severity)}>
                      {f.severity}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-poseidon-text">
                    {f.title}
                  </h3>
                  <div className="mt-5 space-y-4 text-sm leading-relaxed text-poseidon-muted">
                    <p>
                      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-poseidon-muted-2">
                        Description
                      </span>
                      {f.description}
                    </p>
                    <p>
                      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-poseidon-muted-2">
                        Impact
                      </span>
                      {f.impact}
                    </p>
                    <p>
                      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-poseidon-muted-2">
                        Recommendation
                      </span>
                      {f.recommendation}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-12 flex flex-wrap gap-4">
            <Link
              href="/audits"
              className="text-sm font-semibold text-poseidon-accent underline-offset-4 hover:underline"
            >
              ← All audits
            </Link>
            <Link
              href="/"
              className="text-sm font-semibold text-poseidon-muted underline-offset-4 hover:text-poseidon-text hover:underline"
            >
              New scan
            </Link>
          </div>
        </div>

        {report.findings.length > 0 ? (
          <aside
            className="mt-10 hidden lg:mt-0 lg:block"
            aria-label="Finding outline"
          >
            <div className="sticky top-32 space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-poseidon-muted-2">
                On this page
              </p>
              <nav className="space-y-1 border-l border-poseidon-border pl-4">
                <a
                  href="#audit-summary"
                  className="block py-1 font-mono text-xs text-poseidon-muted transition hover:text-poseidon-accent"
                >
                  Overview
                </a>
                <a
                  href="#audit-findings"
                  className="block py-1 font-mono text-xs text-poseidon-muted transition hover:text-poseidon-accent"
                >
                  All findings
                </a>
              </nav>
              <p className="pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-poseidon-muted-2">
                By finding
              </p>
              <ul className="max-h-[min(60vh,28rem)] space-y-2 overflow-y-auto border-l border-poseidon-border pl-4 pr-1">
                {report.findings.map((f) => (
                  <li key={f.id}>
                    <a
                      href={`#finding-${f.id}`}
                      className="line-clamp-2 text-xs leading-snug text-poseidon-muted transition hover:text-poseidon-accent"
                    >
                      {f.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
