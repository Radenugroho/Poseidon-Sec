import { siteConfig } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-poseidon-border bg-poseidon-surface/40">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-display text-lg font-semibold text-poseidon-text">
              {siteConfig.name}
            </p>
            <p className="mt-1 max-w-md text-sm text-poseidon-muted">
              AI-assisted preliminary review, not a substitute for a full manual
              audit.
            </p>
          </div>
          <nav
            className="flex flex-col gap-2 font-mono text-xs uppercase tracking-wider text-poseidon-muted sm:items-end sm:text-sm"
            aria-label="Footer"
          >
            <a
              href={siteConfig.links.documentation}
              className="underline-offset-4 hover:text-poseidon-accent hover:underline"
            >
              Documentation
            </a>
            <a
              href={siteConfig.links.support}
              className="underline-offset-4 hover:text-poseidon-accent hover:underline"
            >
              Support
            </a>
            <a
              href={siteConfig.links.company}
              className="underline-offset-4 hover:text-poseidon-accent hover:underline"
            >
              Company
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
