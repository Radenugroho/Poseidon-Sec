"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { CodeBlock, Finding, Severity } from "@/lib/mock-audit";
import { AuditCodeBlock } from "@/components/AuditCodeBlock";

function sectionLabel(text: string) {
  return (
    <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-poseidon-muted-2">
      {text}
    </span>
  );
}

function codeGrid(blocks: CodeBlock[], idPrefix: string, codePair: boolean) {
  if (blocks.length === 0) return null;
  return (
    <div
      className={
        codePair && blocks.length === 2
          ? "grid gap-4 lg:grid-cols-2 lg:items-start"
          : "grid gap-4"
      }
    >
      {blocks.map((block, i) => (
        <AuditCodeBlock key={`${idPrefix}-${i}`} {...block} />
      ))}
    </div>
  );
}

type AuditFindingCardProps = {
  finding: Finding;
  severityClassName: (s: Severity) => string;
  defaultOpen?: boolean;
};

export function AuditFindingCard({
  finding: f,
  severityClassName,
  defaultOpen = false,
}: AuditFindingCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  const rich = Boolean(
    f.codeBlocks?.length ||
      f.explanation ||
      f.rootCause ||
      f.references?.length,
  );

  const blocks = f.codeBlocks ?? [];
  const vulnerableBlocks = blocks.filter((b) => b.variant !== "patched");
  const patchedBlocks = blocks.filter((b) => b.variant === "patched");
  const sideBySideCode =
    vulnerableBlocks.length === 1 &&
    patchedBlocks.length === 1 &&
    vulnerableBlocks.length + patchedBlocks.length === blocks.length;

  return (
    <li id={`finding-${f.id}`} className="scroll-mt-36 list-none">
      <details
        open={open}
        onToggle={(e) => setOpen(e.currentTarget.open)}
        className={`rounded-2xl border border-poseidon-border border-l-4 border-l-poseidon-accent/50 bg-poseidon-surface-elevated/35 shadow-sm ${
          open ? "shadow-[0_0_0_1px_rgba(0,245,228,0.08)]" : ""
        }`}
      >
        <summary className="cursor-pointer list-none px-4 py-4 marker:content-none sm:px-5 sm:py-5 [&::-webkit-details-marker]:hidden">
          <span className="flex items-start justify-between gap-3">
            <span className="min-w-0 flex-1 text-left">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-poseidon-muted">{f.id}</span>
                <span className={severityClassName(f.severity)}>{f.severity}</span>
              </span>
              <span className="mt-2 block font-display text-lg font-semibold tracking-tight text-poseidon-text sm:text-xl">
                {f.title}
              </span>
              <span className="mt-2 block font-mono text-[10px] uppercase tracking-wider sm:text-[11px]">
                {open ? (
                  <span className="text-poseidon-muted-2">Click to collapse</span>
                ) : (
                  <span className="text-poseidon-accent">Click to expand full analysis</span>
                )}
              </span>
            </span>
            <ChevronDown
              className={`mt-1 h-5 w-5 shrink-0 transition-transform duration-200 ${
                open
                  ? "rotate-180 text-poseidon-accent"
                  : "text-poseidon-muted"
              }`}
              strokeWidth={2}
              aria-hidden
            />
          </span>
        </summary>

        <div className="border-t border-poseidon-border px-4 pb-5 pt-2 sm:px-5 sm:pb-6">
          {rich ? (
            <div className="space-y-6 text-sm leading-relaxed text-poseidon-muted">
              <div>
                {sectionLabel("Summary")}
                <p>{f.description}</p>
              </div>

              {f.explanation ? (
                <div>
                  {sectionLabel("Vulnerability explained")}
                  <p className="whitespace-pre-wrap">{f.explanation}</p>
                </div>
              ) : null}

              {f.rootCause ? (
                <div>
                  {sectionLabel("Root cause")}
                  <p>{f.rootCause}</p>
                </div>
              ) : null}

              {sideBySideCode ? (
                <div>
                  {sectionLabel("Affected code and suggested fix")}
                  <p className="mb-3 text-xs text-poseidon-muted-2">
                    Vulnerable pattern (left) and illustrative safe pattern (right) on wide
                    screens; stacked on mobile.
                  </p>
                  <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
                    <AuditCodeBlock {...vulnerableBlocks[0]!} />
                    <AuditCodeBlock {...patchedBlocks[0]!} />
                  </div>
                </div>
              ) : (
                <>
                  {vulnerableBlocks.length > 0 ? (
                    <div>
                      {sectionLabel("Affected code")}
                      {codeGrid(vulnerableBlocks, `${f.id}-vuln`, false)}
                    </div>
                  ) : null}

                  {patchedBlocks.length > 0 ? (
                    <div>
                      {sectionLabel("Suggested fix")}
                      <p className="mb-3 text-xs text-poseidon-muted-2">
                        Illustrative pattern below; adapt to your codebase and run tests.
                      </p>
                      {codeGrid(patchedBlocks, `${f.id}-fix`, false)}
                    </div>
                  ) : null}
                </>
              )}

              {!sideBySideCode &&
              vulnerableBlocks.length === 0 &&
              patchedBlocks.length === 0 &&
              blocks.length > 0 ? (
                <div>
                  {sectionLabel("Code")}
                  {codeGrid(blocks, `${f.id}-code`, blocks.length === 2)}
                </div>
              ) : null}

              <div>
                {sectionLabel("Impact")}
                <p>{f.impact}</p>
              </div>

              <div>
                {sectionLabel("Remediation")}
                <p>{f.recommendation}</p>
              </div>

              {f.references?.length ? (
                <div>
                  {sectionLabel("References")}
                  <ul className="list-none space-y-1.5 p-0">
                    {f.references.map((ref) => (
                      <li key={ref.label} className="font-mono text-xs">
                        {ref.url ? (
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-poseidon-accent underline-offset-4 hover:underline"
                          >
                            {ref.label}
                          </a>
                        ) : (
                          <span className="text-poseidon-muted">{ref.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-4 text-sm leading-relaxed text-poseidon-muted">
              <div>
                {sectionLabel("Description")}
                <p>{f.description}</p>
              </div>
              <div>
                {sectionLabel("Impact")}
                <p>{f.impact}</p>
              </div>
              <div>
                {sectionLabel("Recommendation")}
                <p>{f.recommendation}</p>
              </div>
            </div>
          )}
        </div>
      </details>
    </li>
  );
}
