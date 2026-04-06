"use client";

import { useCallback, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { CodeBlock as CodeBlockModel } from "@/lib/mock-audit";

export type AuditCodeBlockProps = CodeBlockModel & {
  className?: string;
};

function variantClasses(variant: CodeBlockModel["variant"]): string {
  switch (variant) {
    case "vulnerable":
      return "border-l-poseidon-warn bg-poseidon-warn/[0.06]";
    case "patched":
      return "border-l-poseidon-accent bg-poseidon-accent/[0.06]";
    default:
      return "border-l-poseidon-muted-2/40 bg-poseidon-bg-2/90";
  }
}

export function AuditCodeBlock({
  caption,
  language,
  code,
  variant,
  fileLabel,
  className = "",
}: AuditCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [code]);

  return (
    <figure
      className={`overflow-hidden rounded-xl border border-y border-r border-poseidon-border border-l-4 bg-poseidon-bg-2/90 ${variantClasses(variant)} ${className}`}
    >
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-poseidon-border px-3 py-2 sm:px-4">
        <div className="min-w-0">
          <span className="font-display text-xs font-semibold text-poseidon-text sm:text-sm">
            {caption}
          </span>
          {fileLabel ? (
            <span className="mt-0.5 block font-mono text-[10px] text-poseidon-muted-2 sm:text-xs">
              {fileLabel}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-md border border-poseidon-border bg-poseidon-surface-elevated/60 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-poseidon-muted">
            {language}
          </span>
          <button
            type="button"
            onClick={onCopy}
            className="poseidon-focus inline-flex items-center gap-1 rounded-lg border border-poseidon-border bg-poseidon-surface-elevated/40 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-poseidon-muted transition hover:border-poseidon-accent/40 hover:text-poseidon-accent"
            aria-label={copied ? "Copied" : "Copy code"}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-poseidon-accent" strokeWidth={2} />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={2} />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </figcaption>
      <pre className="max-h-[min(70vh,28rem)] overflow-x-auto overflow-y-auto p-3 sm:p-4">
        <code className="font-mono text-[11px] leading-relaxed text-poseidon-text sm:text-xs">
          {code}
        </code>
      </pre>
    </figure>
  );
}
