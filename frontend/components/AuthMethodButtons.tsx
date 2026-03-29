"use client";

import { GitBranch } from "lucide-react";
import { AuthOAuthRow } from "@/components/AuthOAuthRow";
import { WalletConnectButton } from "@/components/wallet-connect-button";
import { isPrivyConfigured } from "@/lib/privy-env";

type AuthMethodButtonsProps = {
  /** Tighter padding for sidebar */
  dense?: boolean;
  /** Larger CTAs for homepage band */
  prominent?: boolean;
  className?: string;
};

export function AuthMethodButtons({
  dense = false,
  prominent = false,
  className = "",
}: AuthMethodButtonsProps) {
  const stackClass = [
    "poseidon-auth-stack",
    dense ? "poseidon-auth-stack--dense" : "",
    prominent && !dense ? "poseidon-auth-stack--prominent" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={stackClass}>
      <WalletConnectButton dense={dense} />
      {isPrivyConfigured ? (
        <AuthOAuthRow />
      ) : (
        <>
          <button
            type="button"
            disabled
            title="Add NEXT_PUBLIC_PRIVY_APP_ID to .env.local (from the Privy dashboard)"
            className="poseidon-auth-btn poseidon-auth-btn--oauth"
          >
            <span className="poseidon-auth-google-mark" aria-hidden>
              G
            </span>
            Continue with Google
          </button>
          <button
            type="button"
            disabled
            title="Add NEXT_PUBLIC_PRIVY_APP_ID to .env.local (from the Privy dashboard)"
            className="poseidon-auth-btn poseidon-auth-btn--oauth"
          >
            <GitBranch className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
            Continue with GitHub
          </button>
        </>
      )}
    </div>
  );
}
