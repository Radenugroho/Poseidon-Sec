"use client";

import { Wallet } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useWalletConnection } from "@solana/react-hooks";
import { WalletConnectModal } from "@/components/wallet-connect-modal";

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
  const { connectors, connect, disconnect, wallet, status, isReady } =
    useWalletConnection();
  const [error, setError] = useState<string | null>(null);
  /** Disconnected: welcome modal. Connected: address / disconnect menu */
  const [modalOpen, setModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const isConnected = status === "connected";
  const address =
    isConnected && wallet ? wallet.account.address.toString() : null;

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [menuOpen]);

  const handleConnect = useCallback(
    async (connectorId: string) => {
      setError(null);
      try {
        await connect(connectorId);
        setModalOpen(false);
      } catch (err) {
        let msg =
          err instanceof Error
            ? err.message
            : typeof err === "object" && err !== null && "message" in err
              ? String((err as { message: unknown }).message)
              : "Unable to connect";
        if (!msg.trim() || msg === "{}") {
          msg =
            "Wallet declined or closed the request. Unlock the extension and try again.";
        }
        setError(msg);
      }
    },
    [connect],
  );

  const handleDisconnect = useCallback(async () => {
    setError(null);
    try {
      await disconnect();
      setMenuOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to disconnect");
    }
  }, [disconnect]);

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      <button
        type="button"
        onClick={() => {
          if (isConnected) {
            setMenuOpen((v) => !v);
          } else {
            setError(null);
            setModalOpen(true);
          }
        }}
        className="poseidon-auth-btn poseidon-auth-btn--email w-full"
        aria-haspopup={isConnected ? "menu" : "dialog"}
        aria-expanded={isConnected ? menuOpen : modalOpen}
      >
        <Wallet className="h-4 w-4 shrink-0 opacity-90" strokeWidth={2} aria-hidden />
        {address ? (
          <span className="font-mono">{truncateAddress(address)}</span>
        ) : (
          <span>Connect wallet</span>
        )}
        {isConnected ? (
          <span className="text-[10px] opacity-80">{menuOpen ? "▲" : "▼"}</span>
        ) : null}
      </button>

      <WalletConnectModal
        open={!isConnected && modalOpen}
        onClose={() => {
          setModalOpen(false);
          setError(null);
        }}
        connectors={connectors}
        isReady={isReady}
        error={error}
        onConnect={handleConnect}
      />

      {isConnected && menuOpen ? (
        <div
          className={`absolute left-0 right-0 z-20 min-w-[220px] rounded-2xl border border-[var(--poseidon-border-strong)] bg-[var(--poseidon-surface-elevated)] p-3 shadow-lg ring-1 ring-white/5 ${
            dense ? "bottom-full mb-2" : "top-full mt-2"
          }`}
          role="menu"
        >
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
          {error ? (
            <p className="mt-2 text-sm font-medium text-red-400">{error}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
