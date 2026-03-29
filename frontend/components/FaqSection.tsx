"use client";

import { useId, useState } from "react";

const faqs = [
  {
    q: "What is Poseidon's AI auditing tool?",
    a: "A free, AI-assisted scanner that highlights potential issues in your Solidity or Rust smart-contract code and related context files. It is meant for early triage, not certification.",
  },
  {
    q: "Is it really free?",
    a: "Yes for this milestone: scans run locally in your browser with mocked results. A future backend may introduce fair-use limits.",
  },
  {
    q: "How does it work?",
    a: "You choose upload source, language, and start a scan. We generate a structured report you can revisit from History.",
  },
  {
    q: "Is this a full audit?",
    a: "No. Manual review by specialists remains the gold standard. Use Poseidon to catch low-hanging fruit early.",
  },
  {
    q: "Can I trust the results?",
    a: "Treat output as guidance. False positives and false negatives are always possible with automated and AI-assisted tools.",
  },
  {
    q: "Can I share my audit results?",
    a: "Yes, reports are rendered in the app and you can share the URL or export content as your policy allows.",
  },
  {
    q: "Who can use this?",
    a: "Builders, security engineers, and teams preparing for a professional audit or internal review.",
  },
  {
    q: "Does Poseidon offer full audits too?",
    a: "Configure your official audit link in site settings when you connect a real services page.",
  },
];

export function FaqSection() {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      className="poseidon-section poseidon-section--tight pb-16 pt-12 sm:pb-24 sm:pt-20"
      aria-labelledby={`${baseId}-faq-heading`}
    >
      <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-poseidon-muted-2">
        Questions
      </p>
      <h2
        id={`${baseId}-faq-heading`}
        className="mt-3 text-center font-display text-2xl font-semibold tracking-tight text-poseidon-text sm:text-3xl"
      >
        FAQ
      </h2>
      <div className="mt-10 space-y-2">
        {faqs.map((item, i) => {
          const expanded = openIndex === i;
          const panelId = `${baseId}-panel-${i}`;
          const buttonId = `${baseId}-button-${i}`;
          return (
            <div
              key={item.q}
              className="rounded-xl border border-poseidon-border bg-poseidon-surface/65"
            >
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  className={`poseidon-focus flex min-h-16 w-full items-start justify-between gap-4 px-4 py-4 text-left text-sm font-medium text-poseidon-text transition sm:px-5 sm:text-base ${
                    expanded
                      ? "bg-poseidon-surface-elevated/35"
                      : "hover:bg-poseidon-surface-elevated/40"
                  }`}
                  onClick={() => setOpenIndex(expanded ? null : i)}
                >
                  <span className="flex min-w-0 flex-1 items-start gap-2 sm:gap-3">
                    <span
                      className="flex h-7 w-8 shrink-0 items-center justify-center rounded-md border border-poseidon-border bg-poseidon-bg-2 font-mono text-[11px] font-semibold tabular-nums text-poseidon-muted-2"
                      aria-hidden
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 pt-0.5 leading-6">{item.q}</span>
                  </span>
                  <span
                    className="relative mt-0.5 h-6 w-6 shrink-0 rounded-full border border-poseidon-accent/30 bg-poseidon-accent-dim text-poseidon-accent"
                    aria-hidden
                  >
                    <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-current" />
                    <span
                      className={`absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-current transition-transform duration-200 ${
                        expanded ? "scale-y-0" : "scale-y-100"
                      }`}
                    />
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-200 ease-out ${
                  expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="min-h-0">
                  <p className="border-t border-poseidon-border px-4 py-4 text-sm leading-relaxed text-poseidon-muted sm:px-5">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
