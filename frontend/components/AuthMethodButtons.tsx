"use client";

import { AuthOAuthRow } from "@/components/AuthOAuthRow";
import { OAuthMark } from "@/components/BrandMarks";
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
            <OAuthMark provider="google" />
            Continue with Google
          </button>
          <button
            type="button"
            disabled
            title="Add NEXT_PUBLIC_PRIVY_APP_ID to .env.local (from the Privy dashboard)"
            className="poseidon-auth-btn poseidon-auth-btn--oauth"
          >
            <OAuthMark provider="github" />
            Continue with GitHub
          </button>
        </>
      )}
    </div>
  );
}
