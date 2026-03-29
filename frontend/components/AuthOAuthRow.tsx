"use client";

import { useLoginWithOAuth } from "@privy-io/react-auth";
import { GitBranch } from "lucide-react";
import { useCallback, useState } from "react";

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
        <span className="poseidon-auth-google-mark" aria-hidden>
          G
        </span>
        {oauthBusy === "google" ? "Opening Google…" : "Continue with Google"}
      </button>
      <button
        type="button"
        disabled={oauthBusy !== null}
        title="Sign in with GitHub"
        className="poseidon-auth-btn poseidon-auth-btn--oauth"
        onClick={() => void runOAuth("github")}
      >
        <GitBranch className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
        {oauthBusy === "github" ? "Opening GitHub…" : "Continue with GitHub"}
      </button>
    </>
  );
}
