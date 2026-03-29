"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  listStoredAudits,
  type StoredAuditMeta,
} from "@/lib/audits-store";
import { SAMPLE_AUDIT_ID } from "@/lib/mock-audit";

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

  const sampleRow: StoredAuditMeta = useMemo(
    () => ({
      id: SAMPLE_AUDIT_ID,
      title: "Sample Protocol (demo)",
      createdAt: new Date().toISOString(),
      status: "completed",
      stack: "solidity",
    }),
    [],
  );

  const merged = useMemo(
    () =>
      [sampleRow, ...rows.filter((r) => r.id !== SAMPLE_AUDIT_ID)].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [rows, sampleRow],
  );

  const filtered = useMemo(() => {
    const q = normalize(filterQuery);
    if (!q) return merged;
    return merged.filter(
      (r) =>
        normalize(r.title).includes(q) || normalize(r.stack).includes(q),
    );
  }, [merged, filterQuery]);

  if (merged.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-poseidon-border bg-poseidon-surface/40 p-10 text-center">
        <p className="text-poseidon-muted">No audits yet.</p>
        <Link
          href="/"
          className="mt-4 inline-block text-sm font-semibold text-poseidon-accent underline-offset-4 hover:underline"
        >
          Start a scan
        </Link>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-poseidon-border border-l-4 border-l-poseidon-warn/50 bg-poseidon-surface/50 p-10 text-center">
        <p className="text-poseidon-muted">No audits match your filter.</p>
        <p className="mt-2 font-mono text-xs text-poseidon-muted-2">
          Try another keyword or clear the search field.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <ul className="space-y-3 md:hidden" aria-label="Audit history">
        {filtered.map((r) => (
          <li
            key={r.id}
            className="rounded-xl border border-poseidon-border border-l-4 border-l-poseidon-accent/35 bg-poseidon-surface-elevated/25 p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium leading-snug text-poseidon-text">
                  {r.title}
                </p>
                <p className="mt-1 font-mono text-xs capitalize text-poseidon-muted">
                  {r.stack}
                </p>
                <p className="mt-2 font-mono text-xs text-poseidon-muted-2">
                  {formatDate(r.createdAt)}
                </p>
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

      <div className="hidden overflow-hidden rounded-xl border border-poseidon-border bg-poseidon-surface/70 md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-poseidon-border bg-poseidon-surface-elevated/60 text-xs uppercase tracking-wide text-poseidon-muted">
              <th className="px-4 py-3 font-medium sm:px-6">Project</th>
              <th className="hidden px-4 py-3 font-medium sm:table-cell sm:px-6">
                Stack
              </th>
              <th className="hidden px-4 py-3 font-medium sm:px-6 md:table-cell">
                Started
              </th>
              <th className="px-4 py-3 font-medium sm:px-6">Status</th>
              <th className="px-4 py-3 font-medium sm:px-6" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr
                key={r.id}
                className="group border-b border-poseidon-border/80 last:border-0 hover:bg-poseidon-surface-elevated/25"
              >
                <td className="border-l-4 border-l-transparent px-4 py-4 font-medium text-poseidon-text transition-colors group-hover:border-l-poseidon-accent sm:px-6">
                  <span className="line-clamp-2">{r.title}</span>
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
