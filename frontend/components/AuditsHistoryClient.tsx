"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  enrichStoredAuditMeta,
  listStoredAudits,
  type StoredAuditMetaEnriched,
} from "@/lib/audits-store";
import {
  RISK_BAND_LABELS,
  SAMPLE_AUDIT_ID,
  type FindingCounts,
  type RiskBand,
  type Severity,
} from "@/lib/mock-audit";

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function normalize(s: string) {
  return s.trim().toLowerCase();
}

function totalFindings(c: FindingCounts): number {
  return c.critical + c.high + c.medium + c.low + c.info;
}

function bandBadgeClass(band: RiskBand): string {
  switch (band) {
    case "A":
      return "bg-poseidon-accent-dim text-poseidon-accent ring-poseidon-accent/25";
    case "B":
      return "bg-poseidon-warn/15 text-poseidon-warn ring-poseidon-warn/30";
    case "C":
      return "bg-[color-mix(in_srgb,#ef4444_18%,transparent)] text-[#fecaca] ring-[color-mix(in_srgb,#ef4444_28%,transparent)]";
  }
}

function severityChipClass(sev: Severity): string {
  const map: Record<Severity, string> = {
    critical: "poseidon-severity poseidon-severity--critical",
    high: "poseidon-severity poseidon-severity--high",
    medium: "poseidon-severity poseidon-severity--medium",
    low: "poseidon-severity poseidon-severity--low",
    info: "poseidon-severity poseidon-severity--info",
  };
  return map[sev];
}

function FindingCountChips({ counts }: { counts: FindingCounts }) {
  const entries = (
    [
      { sev: "critical" as const, n: counts.critical },
      { sev: "high" as const, n: counts.high },
      { sev: "medium" as const, n: counts.medium },
      { sev: "low" as const, n: counts.low },
      { sev: "info" as const, n: counts.info },
    ] as const
  ).filter((e) => e.n > 0);

  if (entries.length === 0) {
    return (
      <span className="font-mono text-xs text-poseidon-muted-2">0 findings</span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1">
      {entries.map(({ sev, n }) => (
        <span
          key={sev}
          className={`inline-flex rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${severityChipClass(sev)}`}
        >
          {sev.slice(0, 1)} {n}
        </span>
      ))}
    </div>
  );
}

function rowMatchesQuery(r: StoredAuditMetaEnriched, q: string): boolean {
  const n = normalize(q);
  if (!n) return true;
  if (normalize(r.title).includes(n) || normalize(r.stack).includes(n)) {
    return true;
  }
  const bandLabel = normalize(RISK_BAND_LABELS[r.riskBand]);
  if (bandLabel.includes(n) || n.includes(bandLabel)) {
    return true;
  }
  if (
    (n === "a" || n === "b" || n === "c") &&
    r.riskBand.toLowerCase() === n
  ) {
    return true;
  }
  if (n.includes(`band ${r.riskBand.toLowerCase()}`)) {
    return true;
  }
  const severities: Severity[] = [
    "critical",
    "high",
    "medium",
    "low",
    "info",
  ];
  for (const s of severities) {
    if (n.includes(s) && r.findingCounts[s] > 0) {
      return true;
    }
  }
  if (n.includes("finding") && totalFindings(r.findingCounts) > 0) {
    return true;
  }
  return false;
}

type AuditsHistoryClientProps = {
  filterQuery?: string;
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="inline-flex rounded-full bg-poseidon-accent-dim px-2.5 py-0.5 font-mono text-xs font-medium capitalize text-poseidon-accent ring-1 ring-poseidon-accent/25">
      {status}
    </span>
  );
}

export function AuditsHistoryClient({
  filterQuery = "",
}: AuditsHistoryClientProps) {
  const rows = listStoredAudits();

  const sampleRow: StoredAuditMetaEnriched = useMemo(
    () =>
      enrichStoredAuditMeta({
        id: SAMPLE_AUDIT_ID,
        title: "Sample Protocol (demo)",
        createdAt: new Date().toISOString(),
        status: "completed",
        stack: "solidity",
      }),
    [],
  );

  const merged = useMemo(() => {
    const enriched = rows.map(enrichStoredAuditMeta);
    const withoutDup = enriched.filter((r) => r.id !== SAMPLE_AUDIT_ID);
    return [sampleRow, ...withoutDup].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [rows, sampleRow]);

  const filtered = useMemo(() => {
    const q = normalize(filterQuery);
    if (!q) return merged;
    return merged.filter((r) => rowMatchesQuery(r, q));
  }, [merged, filterQuery]);

  const sectionHeader = (
    <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2
          id="audit-history-list-heading"
          className="font-display text-xl font-bold tracking-tight text-poseidon-text sm:text-2xl"
        >
          Your scan history
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-poseidon-muted">
          <span className="font-semibold text-poseidon-text">Risk band</span> and{" "}
          <span className="font-semibold text-poseidon-text">finding mix</span> are shown for every
          row. Filter by{" "}
          <span className="font-mono text-poseidon-accent">high</span>,{" "}
          <span className="font-mono text-poseidon-accent">critical</span>,{" "}
          <span className="font-mono text-poseidon-accent">stable</span>, or project name.
        </p>
      </div>
    </div>
  );

  if (merged.length === 0) {
    return (
      <div className="mt-8 border-t border-poseidon-border-strong pt-8">
        {sectionHeader}
        <div className="rounded-xl border border-dashed border-poseidon-border bg-poseidon-surface/40 p-10 text-center">
          <p className="text-poseidon-muted">No audits yet.</p>
          <Link
            href="/"
            className="mt-4 inline-block text-sm font-semibold text-poseidon-accent underline-offset-4 hover:underline"
          >
            Start a scan
          </Link>
        </div>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="mt-8 border-t border-poseidon-border-strong pt-8">
        {sectionHeader}
        <div className="rounded-xl border-2 border-poseidon-warn/35 bg-poseidon-warn/5 p-10 text-center">
          <p className="font-medium text-poseidon-text">No audits match your filter.</p>
          <p className="mt-2 font-mono text-xs text-poseidon-muted">
            Try another keyword or clear the search field.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 border-t border-poseidon-border-strong pt-8">
      {sectionHeader}
      <ul className="space-y-3 md:hidden" aria-labelledby="audit-history-list-heading">
        {filtered.map((r) => (
          <li
            key={r.id}
            className={`rounded-xl border border-poseidon-border p-4 shadow-sm ${
              r.id === SAMPLE_AUDIT_ID
                ? "border-poseidon-accent/50 bg-poseidon-accent/[0.06] ring-1 ring-poseidon-accent/20"
                : "border-l-4 border-l-poseidon-accent/35 bg-poseidon-surface-elevated/25"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium leading-snug text-poseidon-text">{r.title}</p>
                  {r.id === SAMPLE_AUDIT_ID ? (
                    <span className="inline-flex rounded-md border border-poseidon-accent/40 bg-poseidon-accent/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-poseidon-accent">
                      Demo sample
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 font-mono text-xs capitalize text-poseidon-muted">
                  {r.stack}
                </p>
                <p className="mt-2 font-mono text-xs text-poseidon-muted-2">
                  {formatDate(r.createdAt)}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide ring-2 ring-inset ${bandBadgeClass(r.riskBand)}`}
                  >
                    {r.riskBand} · {RISK_BAND_LABELS[r.riskBand]}
                  </span>
                  <span className="font-mono text-[10px] text-poseidon-muted-2">
                    {totalFindings(r.findingCounts)} findings
                  </span>
                </div>
                <div className="mt-2">
                  <FindingCountChips counts={r.findingCounts} />
                </div>
              </div>
              <StatusBadge status={r.status} />
            </div>
            <Link
              href={`/audit/${r.id}`}
              className="poseidon-focus mt-4 inline-flex rounded-md text-sm font-semibold text-poseidon-accent underline-offset-4 hover:underline"
            >
              Open report →
            </Link>
          </li>
        ))}
      </ul>

      <div
        className="hidden overflow-hidden rounded-xl border-2 border-poseidon-border-strong bg-poseidon-surface/70 shadow-[0_0_0_1px_rgba(0,245,228,0.06)] md:block"
        aria-labelledby="audit-history-list-heading"
      >
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-poseidon-accent/25 bg-poseidon-surface-elevated/80 text-[11px] font-semibold uppercase tracking-wider text-poseidon-accent sm:text-xs">
              <th className="px-4 py-3.5 font-medium sm:px-6">Project</th>
              <th className="hidden px-4 py-3.5 font-medium sm:table-cell sm:px-6">
                Stack
              </th>
              <th className="hidden px-4 py-3.5 font-medium sm:px-6 md:table-cell">
                Started
              </th>
              <th className="px-4 py-3.5 font-medium sm:px-6">Risk band</th>
              <th className="px-4 py-3.5 font-medium sm:px-6">Findings</th>
              <th className="px-4 py-3.5 font-medium sm:px-6">Status</th>
              <th className="px-4 py-3.5 font-medium sm:px-6" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr
                key={r.id}
                className={`group border-b border-poseidon-border/80 last:border-0 hover:bg-poseidon-surface-elevated/25 ${
                  r.id === SAMPLE_AUDIT_ID ? "bg-poseidon-accent/[0.04]" : ""
                }`}
              >
                <td className="border-l-4 border-l-transparent px-4 py-4 font-medium text-poseidon-text transition-colors group-hover:border-l-poseidon-accent sm:px-6">
                  <span className="line-clamp-2">{r.title}</span>
                  {r.id === SAMPLE_AUDIT_ID ? (
                    <span className="mt-1 inline-flex rounded border border-poseidon-accent/35 bg-poseidon-accent/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-poseidon-accent">
                      Demo sample
                    </span>
                  ) : null}
                  <span className="mt-1 block font-mono text-xs text-poseidon-muted sm:hidden">
                    {r.stack}
                  </span>
                </td>
                <td className="hidden px-4 py-4 font-mono text-xs capitalize text-poseidon-muted sm:table-cell sm:px-6">
                  {r.stack}
                </td>
                <td className="hidden px-4 py-4 font-mono text-xs text-poseidon-muted sm:px-6 md:table-cell">
                  {formatDate(r.createdAt)}
                </td>
                <td className="px-4 py-4 sm:px-6">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide ring-2 ring-inset ${bandBadgeClass(r.riskBand)}`}
                  >
                    {r.riskBand}
                  </span>
                  <span className="mt-1.5 block text-xs font-medium text-poseidon-muted">
                    {RISK_BAND_LABELS[r.riskBand]}
                  </span>
                </td>
                <td className="px-4 py-4 sm:px-6">
                  <div className="space-y-2">
                    <p className="font-mono text-xs font-semibold text-poseidon-text">
                      {totalFindings(r.findingCounts)} total
                    </p>
                    <FindingCountChips counts={r.findingCounts} />
                  </div>
                </td>
                <td className="px-4 py-4 sm:px-6">
                  <StatusBadge status={r.status} />
                </td>
                <td className="px-4 py-4 text-right sm:px-6">
                  <Link
                    href={`/audit/${r.id}`}
                    className="font-semibold text-poseidon-accent underline-offset-4 hover:underline"
                  >
                    Open
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
