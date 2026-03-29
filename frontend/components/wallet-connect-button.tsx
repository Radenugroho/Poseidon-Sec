"use client";

import { Wallet } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  useConnectWallet,
  useDisconnectWallet,
  useWallet,
} from "@solana/react-hooks";

const CONNECTORS = [
  { id: "wallet-standard:phantom", label: "Phantom" },
  { id: "wallet-standard:solflare", label: "Solflare" },
  { id: "wallet-standard:backpack", label: "Backpack" },
] as const;

function truncateAddress(address: string) {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

type WalletConnectButtonProps = {
  /** Sidebar: open menu upward; hero: open downward */
  dense?: boolean;
  className?: string;
};

export function WalletConnectButton({
  dense = false,
  className = "",
}: WalletConnectButtonProps) {
  const wallet = useWallet();
  const connectWallet = useConnectWallet();
  const disconnectWallet = useDisconnectWallet();
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const isConnected = wallet.status === "connected";
  const address =
    isConnected && wallet.session
      ? wallet.session.account.address.toString()
      : null;

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const handleConnect = useCallback(
    async (connectorId: string) => {
      setError(null);
      try {
        await connectWallet(connectorId, { autoConnect: true });
        setOpen(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to connect");
      }
    },
    [connectWallet],
  );

  const handleDisconnect = useCallback(async () => {
    setError(null);
    try {
      await disconnectWallet();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to disconnect");
    }
  }, [disconnectWallet]);

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="poseidon-auth-btn poseidon-auth-btn--email w-full"
      >
        <Wallet className="h-4 w-4 shrink-0 opacity-90" strokeWidth={2} aria-hidden />
        {address ? (
          <span className="font-mono">{truncateAddress(address)}</span>
        ) : (
          <span>Connect wallet</span>
        )}
        <span className="text-[10px] opacity-80">{open ? "▲" : "▼"}</span>
      </button>

      {open ? (
        <div
          className={`absolute left-0 right-0 z-20 min-w-[220px] rounded-2xl border border-[var(--poseidon-border-strong)] bg-[var(--poseidon-surface-elevated)] p-3 shadow-lg ring-1 ring-white/5 ${
            dense ? "bottom-full mb-2" : "top-full mt-2"
          }`}
          role="menu"
        >
          {isConnected ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-[var(--poseidon-border)] bg-[var(--poseidon-bg-2)] px-3 py-2">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--poseidon-muted)]">
                  Browser wallet (devnet)
                </p>
                <p
                  className="mt-1 font-mono text-sm text-[var(--poseidon-text)]"
                  title={address ?? ""}
                >
                  {address ? truncateAddress(address) : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleDisconnect()}
                className="w-full rounded-full border border-poseidon-border-strong bg-poseidon-bg px-4 py-2 text-sm font-medium text-poseidon-muted transition hover:border-poseidon-accent/35 hover:text-poseidon-text"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--poseidon-muted)]">
                Wallet Standard
              </p>
              <div className="space-y-1.5">
                {CONNECTORS.map((connector) => (
                  <button
                    key={connector.id}
                    type="button"
                    onClick={() => void handleConnect(connector.id)}
                    className="flex w-full items-center justify-between rounded-full border border-poseidon-border-strong bg-poseidon-bg px-4 py-2 text-sm font-medium text-poseidon-muted transition hover:border-poseidon-accent/35 hover:text-poseidon-text"
                  >
                    <span>{connector.label}</span>
                    <span className="text-xs text-[var(--poseidon-muted-2)]">Connect</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {error ? (
            <p className="mt-2 text-sm font-medium text-red-400">{error}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
