"use client";

import { BookOpen, Layers, ShieldAlert } from "lucide-react";
import { RISK_BAND_LABELS, type RiskBand } from "@/lib/mock-audit";

const SEVERITY_ROWS: { key: string; label: string; body: string }[] = [
  {
    key: "critical",
    label: "Critical",
    body: "Exploitable under realistic conditions; address before any mainnet use.",
  },
  {
    key: "high",
    label: "High",
    body: "Serious weakness or dangerous pattern; likely needs design or code change.",
  },
  {
    key: "medium",
    label: "Medium",
    body: "Material risk in some configurations or integrations.",
  },
  {
    key: "low",
    label: "Low",
    body: "Hardening or clarity issue; lower immediate exploit likelihood.",
  },
  {
    key: "info",
    label: "Info",
    body: "Best practice, documentation, or maintainability note.",
  },
];

const SIGNAL_ROWS: { source: string; weight: string; note: string }[] = [
  {
    source: "Pattern library",
    weight: "~45%",
    note: "Known vulnerability shapes and unsafe idioms matched against your upload.",
  },
  {
    source: "Heuristic checks",
    weight: "~30%",
    note: "Structural rules (access control surfaces, external calls, value flows).",
  },
  {
    source: "Model narrative",
    weight: "~25%",
    note: "LLM-assisted explanation and prioritization; not a formal proof.",
  },
];

const BAND_ROWS: { band: RiskBand; range: string; note: string }[] = [
  {
    band: "A",
    range: "Band A",
    note: `No critical or high findings in this snapshot (${RISK_BAND_LABELS.A}).`,
  },
  {
    band: "B",
    range: "Band B",
    note: `At least one high finding (${RISK_BAND_LABELS.B}).`,
  },
  {
    band: "C",
    range: "Band C",
    note: `At least one critical finding (${RISK_BAND_LABELS.C}).`,
  },
];

const CANNOT_DETECT = [
  "Business logic errors that look intentional on-chain",
  "Off-chain governance, ops, or key-management compromise",
  "Malicious deployer intent or hidden upgrade paths not visible in submitted code",
  "Economic attacks that depend on market or MEV context beyond the snippet",
  "Complete coverage of all compiler versions, optimizers, and toolchain edge cases",
];

export function AuditMethodologyDisclosure() {
  return (
    <section
      id="audit-methodology"
      className="scroll-mt-28 space-y-4 sm:scroll-mt-24"
      aria-labelledby="audit-methodology-heading"
    >
      <div className="relative overflow-hidden rounded-2xl border border-poseidon-accent/40 bg-gradient-to-br from-poseidon-accent/[0.14] via-poseidon-surface-elevated/50 to-poseidon-bg-2 p-5 shadow-[0_0_0_1px_rgba(0,245,228,0.12),0_12px_48px_rgba(0,245,228,0.08)] sm:p-6">
        <div
          className="pointer-events-none absolute inset-y-3 left-0 w-1 rounded-full bg-poseidon-accent shadow-[0_0_16px_var(--poseidon-glow)]"
          aria-hidden
        />
        <p className="pl-4 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-poseidon-accent sm:pl-5">
          New on History
        </p>
        <h2
          id="audit-methodology-heading"
          className="font-display mt-2 pl-4 text-xl font-bold tracking-tight text-poseidon-text sm:pl-5 sm:text-2xl"
        >
          Methodology, risk bands, and limits
        </h2>
        <p className="mt-2 pl-4 text-sm leading-relaxed text-poseidon-muted sm:pl-5 sm:text-base">
          Every saved scan below shows a{" "}
          <strong className="font-semibold text-poseidon-text">risk band</strong> (A–C) and a{" "}
          <strong className="font-semibold text-poseidon-text">finding mix</strong>. Full rubric and
          disclaimers stay in the panel under this banner—open by default so nothing is hidden.
        </p>
        <ul className="mt-5 space-y-3 pl-4 sm:pl-5">
          <li className="flex gap-3 text-sm text-poseidon-muted">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-poseidon-accent/30 bg-poseidon-accent/10 text-poseidon-accent">
              <Layers className="h-4 w-4" strokeWidth={2} aria-hidden />
            </span>
            <span>
              <span className="font-medium text-poseidon-text">Band A / B / C</span> — worst
              severity in that report: Stable (no high/critical), Review (≥1 high), Elevated (≥1
              critical).
            </span>
          </li>
          <li className="flex gap-3 text-sm text-poseidon-muted">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-poseidon-accent/30 bg-poseidon-accent/10 text-poseidon-accent">
              <BookOpen className="h-4 w-4" strokeWidth={2} aria-hidden />
            </span>
            <span>
              <span className="font-medium text-poseidon-text">Signal mix</span> — pattern library,
              heuristics, and model text (illustrative weights in the full guide).
            </span>
          </li>
          <li className="flex gap-3 text-sm text-poseidon-muted">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-poseidon-warn/35 bg-poseidon-warn/10 text-poseidon-warn">
              <ShieldAlert className="h-4 w-4" strokeWidth={2} aria-hidden />
            </span>
            <span>
              <span className="font-medium text-poseidon-text">Not a formal audit</span> — AI scans
              miss whole classes of issues; always DYOR before mainnet.
            </span>
          </li>
        </ul>
      </div>

      <details
        open
        className="group rounded-xl border border-poseidon-border-strong bg-poseidon-surface/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] ring-1 ring-poseidon-accent/15"
      >
        <summary className="cursor-pointer list-none px-4 py-4 font-display text-base font-semibold tracking-tight text-poseidon-text outline-none marker:content-none [&::-webkit-details-marker]:hidden sm:px-5 sm:py-4 sm:text-lg">
          <span className="flex items-center justify-between gap-3">
            <span className="text-poseidon-accent">Full guide: how to read results</span>
            <span
              className="shrink-0 rounded-full border border-poseidon-border bg-poseidon-bg-2 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-poseidon-muted transition group-open:border-poseidon-accent/40 group-open:text-poseidon-accent"
              aria-hidden
            >
              <span className="group-open:hidden">Expand</span>
              <span className="hidden group-open:inline">Collapse</span>
            </span>
          </span>
        </summary>
      <div className="space-y-6 border-t border-poseidon-border px-4 pb-5 pt-4 text-sm text-poseidon-muted sm:px-5 sm:pb-6">
        <section>
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-poseidon-muted-2">
            Overview
          </h3>
          <p className="mt-2 leading-relaxed">
            Each scan is a <strong className="font-medium text-poseidon-text">point-in-time</strong>{" "}
            AI-assisted review of the code you provide. Results are{" "}
            <strong className="font-medium text-poseidon-text">indicative only</strong> and do not
            replace a professional audit, formal verification, or your own review.
          </p>
          <p className="mt-2 rounded-lg border border-poseidon-warn/25 bg-poseidon-warn/5 px-3 py-2 text-xs leading-relaxed text-poseidon-muted">
            <strong className="text-poseidon-warn">Important:</strong> A clear band or low
            finding count does not mean the contract is safe to deploy. Always DYOR.
          </p>
        </section>

        <section>
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-poseidon-muted-2">
            Risk band (history)
          </h3>
          <p className="mt-2 text-xs leading-relaxed">
            Bands summarize the{" "}
            <span className="text-poseidon-text">worst reported severity</span> in that scan. They
            are not a numeric security score.
          </p>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed">
            {BAND_ROWS.map((row) => (
              <li
                key={row.band}
                className="flex gap-2 border-l-2 border-poseidon-accent/30 pl-3"
              >
                <span className="shrink-0 font-mono font-semibold text-poseidon-accent">
                  {row.band}
                </span>
                <span>{row.note}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-poseidon-muted-2">
            Severity rubric
          </h3>
          <dl className="mt-3 space-y-2 text-xs leading-relaxed">
            {SEVERITY_ROWS.map((row) => (
              <div key={row.key} className="grid gap-1 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-3">
                <dt className="font-mono font-semibold capitalize text-poseidon-text">
                  {row.label}
                </dt>
                <dd>{row.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-poseidon-muted-2">
            Signal mix (illustrative)
          </h3>
          <p className="mt-2 text-xs leading-relaxed">
            In this milestone, findings combine deterministic checks with model-generated text.
            Weights describe emphasis, not precision math.
          </p>
          <div className="mt-3 overflow-hidden rounded-lg border border-poseidon-border">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-poseidon-border bg-poseidon-surface-elevated/50 text-poseidon-muted-2">
                  <th className="px-3 py-2 font-medium">Source</th>
                  <th className="px-3 py-2 font-medium">Weight</th>
                  <th className="hidden px-3 py-2 font-medium sm:table-cell">Role</th>
                </tr>
              </thead>
              <tbody className="text-poseidon-muted">
                {SIGNAL_ROWS.map((row) => (
                  <tr
                    key={row.source}
                    className="border-b border-poseidon-border/80 last:border-0"
                  >
                    <td className="px-3 py-2 font-medium text-poseidon-text">{row.source}</td>
                    <td className="px-3 py-2 font-mono text-poseidon-muted">{row.weight}</td>
                    <td className="hidden px-3 py-2 sm:table-cell">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-poseidon-muted-2 sm:hidden">
            {SIGNAL_ROWS.map((r) => r.note).join(" ")}
          </p>
        </section>

        <section>
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-poseidon-muted-2">
            Limiting factors (mock milestone)
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed">
            <li>Reports are generated for demo flows; coverage is not exhaustive.</li>
            <li>History is stored in this browser only unless you add an account or API later.</li>
            <li>Incomplete or obfuscated source lowers confidence—treat gaps as risk.</li>
          </ul>
        </section>

        <section>
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-poseidon-muted-2">
            What this scan cannot detect
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed">
            {CANNOT_DETECT.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
    </details>
    </section>
  );
}
