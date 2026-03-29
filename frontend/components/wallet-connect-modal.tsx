"use client";

import type { WalletConnector } from "@solana/client";
import { ExternalLink, Wallet, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PoseidonMark } from "@/components/BrandMarks";
import {
  isSuggestedWalletInstalled,
  SUGGESTED_SOLANA_WALLETS,
  suggestionMatchesSearch,
} from "@/lib/suggested-solana-wallets";
import { siteConfig } from "@/lib/site-config";

export type WalletConnectModalProps = {
  open: boolean;
  onClose: () => void;
  connectors: readonly WalletConnector[];
  isReady: boolean;
  error: string | null;
  onConnect: (connectorId: string) => Promise<void>;
};

function connectorSearchHaystack(c: WalletConnector): string {
  const idPart = c.id.replace(/^wallet-standard:/i, "");
  return `${c.name} ${idPart}`.toLowerCase();
}

export function WalletConnectModal({
  open,
  onClose,
  connectors,
  isReady,
  error,
  onConnect,
}: WalletConnectModalProps) {
  const [query, setQuery] = useState("");
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const queryLower = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!queryLower) return [...connectors];
    return connectors.filter((c) => connectorSearchHaystack(c).includes(queryLower));
  }, [connectors, queryLower]);

  const suggestedVisible = useMemo(() => {
    return SUGGESTED_SOLANA_WALLETS.filter(
      (s) =>
        !isSuggestedWalletInstalled(s, connectors) &&
        suggestionMatchesSearch(s, queryLower),
    );
  }, [connectors, queryLower]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setConnectingId(null);
      return;
    }
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusable = () =>
      [
        ...panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ];
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const nodes = focusable();
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    panel.addEventListener("keydown", onKeyDown);
    return () => panel.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleConnect = useCallback(
    async (connectorId: string) => {
      setConnectingId(connectorId);
      try {
        await onConnect(connectorId);
      } finally {
        setConnectingId(null);
      }
    },
    [onConnect],
  );

  if (typeof document === "undefined") return null;
  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-connect-welcome-title"
        className="max-h-[min(90vh,640px)] w-full max-w-md overflow-hidden rounded-2xl border border-[var(--poseidon-border-strong)] bg-[var(--poseidon-surface-elevated)] shadow-xl ring-1 ring-white/5"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--poseidon-border)] px-5 pb-4 pt-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <PoseidonMark
              className="h-12 w-12 shrink-0 object-contain"
              priority={false}
            />
            <div className="min-w-0">
              <h2
                id="wallet-connect-welcome-title"
                className="font-display text-lg font-semibold tracking-tight text-[var(--poseidon-text)]"
              >
                Welcome to {siteConfig.productName}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--poseidon-muted)]">
                Connect a Wallet Standard browser wallet on devnet to continue.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="poseidon-focus shrink-0 rounded-lg p-2 text-[var(--poseidon-muted)] transition hover:bg-[var(--poseidon-bg-2)] hover:text-[var(--poseidon-text)]"
            aria-label="Close"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="space-y-3 px-5 py-4">
          <label className="block">
            <span className="sr-only">Search wallets</span>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search wallets…"
              autoComplete="off"
              className="w-full rounded-xl border border-poseidon-border-strong bg-poseidon-bg px-3 py-2.5 text-sm text-poseidon-text placeholder:text-[var(--poseidon-muted-2)] outline-none ring-poseidon-accent/30 focus:border-poseidon-accent/40 focus:ring-2"
            />
          </label>

          <div className="max-h-[min(50vh,360px)] space-y-4 overflow-y-auto pr-1">
            <div className="space-y-1.5">
              <p className="px-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--poseidon-muted)]">
                In this browser
              </p>
              {!isReady ? (
                <p className="px-1 py-3 text-center text-sm text-[var(--poseidon-muted)]">
                  Detecting wallets…
                </p>
              ) : connectors.length === 0 ? (
                <p className="px-1 py-3 text-center text-sm text-[var(--poseidon-muted)]">
                  No Wallet Standard wallets detected yet. Try refreshing after
                  installing an extension, or install one from the list below.
                </p>
              ) : filtered.length === 0 ? (
                <p className="px-1 py-3 text-center text-sm text-[var(--poseidon-muted)]">
                  No installed wallets match your search.
                </p>
              ) : (
                filtered.map((connector) => (
                  <button
                    key={connector.id}
                    type="button"
                    disabled={connectingId !== null}
                    onClick={() => void handleConnect(connector.id)}
                    className="flex w-full items-center gap-3 rounded-xl border border-poseidon-border-strong bg-poseidon-bg px-3 py-2.5 text-left text-sm font-medium text-poseidon-muted transition hover:border-poseidon-accent/35 hover:text-poseidon-text disabled:opacity-50"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--poseidon-bg-2)]">
                      {connector.icon ? (
                        <img
                          src={connector.icon}
                          alt=""
                          className="h-7 w-7 object-contain"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-display text-xs font-bold uppercase text-poseidon-accent">
                          {connector.name.slice(0, 1)}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{connector.name}</span>
                    <span className="shrink-0 text-xs text-[var(--poseidon-muted-2)]">
                      {connectingId === connector.id ? "…" : "Connect"}
                    </span>
                  </button>
                ))
              )}
            </div>

            {suggestedVisible.length > 0 ? (
              <div className="space-y-1.5 border-t border-[var(--poseidon-border)] pt-3">
                <p className="px-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--poseidon-muted)]">
                  Get a wallet
                </p>
                <p className="px-1 text-[11px] leading-snug text-[var(--poseidon-muted-2)]">
                  Install a browser extension, then refresh this page if it does
                  not appear above.
                </p>
                <ul className="space-y-1">
                  {suggestedVisible.map((s) => (
                    <li key={s.id}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-xl border border-transparent px-2 py-2 text-sm text-poseidon-muted transition hover:border-poseidon-border-strong hover:bg-[var(--poseidon-bg-2)] hover:text-poseidon-text"
                      >
                        <ExternalLink
                          className="h-4 w-4 shrink-0 text-poseidon-accent/80"
                          aria-hidden
                        />
                        <span className="min-w-0 flex-1 font-medium">{s.name}</span>
                        <span className="shrink-0 text-xs text-[var(--poseidon-muted-2)]">
                          Install
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {error ? (
            <p className="text-sm font-medium text-red-400" role="alert">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2 border-t border-[var(--poseidon-border)] px-5 py-3 text-[10px] text-[var(--poseidon-muted-2)]">
          <Wallet className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden />
          <span>Wallet Standard · devnet</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
