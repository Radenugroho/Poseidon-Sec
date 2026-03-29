"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { createMockAuditAndStore } from "@/lib/audits-store";
import { SAMPLE_AUDIT_ID } from "@/lib/mock-audit";

type SourceTab = "upload" | "url" | "github";
type Stack = "solidity" | "rust";

const langActiveClass =
  "bg-poseidon-accent text-poseidon-bg shadow-[0_2px_12px_var(--poseidon-btn-primary-shadow)]";

export function UploadPanel() {
  const router = useRouter();
  const [source, setSource] = useState<SourceTab>("upload");
  const [stack, setStack] = useState<Stack>("solidity");
  const [urlInput, setUrlInput] = useState("");
  const [githubInput, setGithubInput] = useState("");
  const [projectTitle, setProjectTitle] = useState("My project");
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fileAccept = stack === "solidity" ? ".sol,.txt,.md" : ".rs,.txt,.md";

  const startScan = useCallback(() => {
    setBusy(true);
    let derivedTitle = projectTitle;
    if (source === "github" && githubInput.trim()) {
      const parts = githubInput.trim().split("/").filter(Boolean);
      derivedTitle = parts.slice(-2).join("/") || projectTitle;
    } else if (source === "url" && urlInput.trim()) {
      const raw = urlInput.trim();
      try {
        const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
        derivedTitle = u.hostname;
      } catch {
        derivedTitle = raw;
      }
    }
    const title = derivedTitle || "Untitled scan";
    window.setTimeout(() => {
      const { meta } = createMockAuditAndStore({
        title,
        stack,
      });
      setBusy(false);
      router.push(`/audit/${meta.id}`);
    }, 600);
  }, [githubInput, projectTitle, router, source, stack, urlInput]);

  const tabs: { id: SourceTab; label: string }[] = [
    { id: "upload", label: "Upload" },
    { id: "url", label: "Live URL" },
    { id: "github", label: "Github" },
  ];

  const sectionTitle = useMemo(() => {
    if (source === "upload") return "Upload";
    if (source === "url") return "Live URL";
    return "GitHub";
  }, [source]);

  const sectionSubtitle = useMemo(() => {
    if (source === "upload") {
      return "Drag & drop your contracts & README.";
    }
    if (source === "url") {
      return "Point us at a repository or live deployment URL.";
    }
    return "Import from a public GitHub repository path.";
  }, [source]);

  const inputRing =
    "focus:border-poseidon-accent focus:outline-none focus:ring-1 focus:ring-poseidon-accent/35";

  return (
    <div className="w-full max-w-3xl text-left">
      <div className="flex justify-center sm:justify-start" role="tablist" aria-label="Source">
        <div className="inline-flex rounded-full border border-poseidon-border bg-poseidon-bg p-0.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={source === t.id}
              className={`poseidon-focus rounded-full px-4 py-2 text-sm font-semibold transition sm:px-5 ${
                source === t.id
                  ? "bg-poseidon-accent text-poseidon-bg shadow-[0_2px_10px_var(--poseidon-btn-primary-shadow)]"
                  : "text-poseidon-muted hover:text-poseidon-text"
              }`}
              onClick={() => setSource(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="mt-6 rounded-2xl border border-poseidon-border-strong/40 bg-gradient-to-b from-poseidon-surface/70 via-poseidon-surface/40 to-poseidon-bg/80 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] sm:mt-8 sm:p-6 lg:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold tracking-tight text-poseidon-text sm:text-3xl">
              {sectionTitle}
            </h2>
            <p className="mt-1.5 max-w-lg text-sm text-poseidon-muted">{sectionSubtitle}</p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={startScan}
            className="poseidon-focus shrink-0 self-start rounded-lg border border-poseidon-border bg-poseidon-surface-elevated px-4 py-2 text-sm font-medium text-poseidon-text transition hover:border-poseidon-border-strong hover:bg-poseidon-surface disabled:opacity-50 sm:self-auto"
          >
            {busy ? "Running…" : "Audit"}
          </button>
        </div>

        <div
          className="mt-6 inline-flex gap-0.5 rounded-[10px] border border-poseidon-border bg-poseidon-bg p-0.5"
          role="group"
          aria-label="Language"
        >
          {(
            [
              { id: "solidity" as const, label: "Solidity" },
              { id: "rust" as const, label: "Rust" },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              className={`poseidon-focus rounded-lg px-4 py-1.5 text-sm font-semibold transition sm:px-5 sm:py-2 ${
                stack === s.id
                  ? langActiveClass
                  : "text-poseidon-muted hover:text-poseidon-text"
              }`}
              onClick={() => setStack(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
        {source === "upload" && (
          <div
            role="presentation"
            onDragEnter={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
            }}
            className={`rounded-xl border border-dashed px-5 py-9 text-center transition sm:py-10 ${
              dragActive
                ? "border-poseidon-accent bg-poseidon-accent-dim"
                : "border-poseidon-accent/40 bg-poseidon-bg hover:border-poseidon-accent/65"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="sr-only"
              multiple
              accept={fileAccept}
              aria-hidden
              tabIndex={-1}
            />
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-poseidon-accent/30 bg-poseidon-accent-dim text-poseidon-accent">
              <Upload className="h-6 w-6" strokeWidth={1.75} aria-hidden />
            </div>
            <p className="mt-4 font-display text-base font-semibold text-poseidon-text">
              Drop files here
            </p>
            <p className="mt-1.5 text-sm text-poseidon-muted">
              Attach {stack === "solidity" ? "Solidity (.sol)" : "Rust (.rs)"} files or context
              files (.txt, .md).
            </p>
            <button
              type="button"
              className="poseidon-focus mt-4 text-sm font-semibold text-poseidon-accent hover:underline"
              onClick={() => fileInputRef.current?.click()}
            >
              Click to upload
            </button>
            <p className="mt-2 text-xs text-poseidon-muted-2">
              Demo scan uses project name; files are optional for now.
            </p>
          </div>
        )}
        {source === "url" && (
          <label className="block">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-poseidon-muted">
              Repository or live URL
            </span>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://"
              className={`mt-2 w-full rounded-[10px] border border-poseidon-border bg-poseidon-bg px-3.5 py-2.5 text-sm text-poseidon-text placeholder:text-poseidon-muted-2/60 ${inputRing}`}
            />
          </label>
        )}
        {source === "github" && (
          <label className="block">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-poseidon-muted">
              GitHub repo (org/name)
            </span>
            <input
              type="text"
              value={githubInput}
              onChange={(e) => setGithubInput(e.target.value)}
              placeholder="acme/protocol"
              className={`mt-2 w-full rounded-[10px] border border-poseidon-border bg-poseidon-bg px-3.5 py-2.5 text-sm text-poseidon-text placeholder:text-poseidon-muted-2/60 ${inputRing}`}
            />
          </label>
        )}
        </div>

        <label className="mt-5 block">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-poseidon-muted">
            Project name
          </span>
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            className={`mt-1.5 w-full rounded-[10px] border border-poseidon-border bg-poseidon-bg px-3.5 py-2.5 text-sm text-poseidon-text ${inputRing}`}
          />
        </label>

        <button
          type="button"
          disabled={busy}
          onClick={startScan}
          className="poseidon-focus poseidon-btn-primary mt-6"
        >
          {busy ? "Running scan…" : "Start audit"}
        </button>
      </div>

      <p className="mt-3 text-sm text-poseidon-muted">
        <Link
          href={`/audit/${SAMPLE_AUDIT_ID}`}
          className="font-medium text-poseidon-accent hover:underline"
        >
          View sample report
        </Link>
        <span className="text-poseidon-muted-2"> — see a completed audit</span>
      </p>
    </div>
  );
}
