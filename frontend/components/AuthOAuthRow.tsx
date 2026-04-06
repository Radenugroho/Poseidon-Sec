"use client";

import { useLoginWithOAuth } from "@privy-io/react-auth";
import { useCallback, useState } from "react";
import { OAuthMark } from "@/components/BrandMarks";

export function AuthOAuthRow() {
  const { initOAuth } = useLoginWithOAuth();
  const [oauthBusy, setOauthBusy] = useState<"google" | "github" | null>(null);

  const runOAuth = useCallback(
    async (provider: "google" | "github") => {
      setOauthBusy(provider);
      try {
        await initOAuth({ provider });
      } catch {
        /* Privy surfaces errors in modal / console */
      } finally {
        setOauthBusy(null);
      }
    },
    [initOAuth],
  );

  return (
    <>
      <button
        type="button"
        disabled={oauthBusy !== null}
        title="Sign in with Google — creates an embedded Solana wallet (devnet)"
        className="poseidon-auth-btn poseidon-auth-btn--oauth"
        onClick={() => void runOAuth("google")}
      >
        <OAuthMark provider="google" />
        {oauthBusy === "google" ? "Opening Google…" : "Continue with Google"}
      </button>
      <button
        type="button"
        disabled={oauthBusy !== null}
        title="Sign in with GitHub"
        className="poseidon-auth-btn poseidon-auth-btn--oauth"
        onClick={() => void runOAuth("github")}
      >
        <OAuthMark provider="github" />
        {oauthBusy === "github" ? "Opening GitHub…" : "Continue with GitHub"}
      </button>
    </>
  );
}
