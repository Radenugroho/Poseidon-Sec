"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Search } from "lucide-react";

export type AppTopBarTab = {
  id: string;
  label: string;
  href: string;
  /** Treat hash as active for this tab (e.g. deep links to in-page anchors). */
  activeWhenHashPrefix?: string;
};

type AppTopBarProps = {
  title: string;
  description?: string;
  children?: ReactNode;
  showSearch?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  tabs?: AppTopBarTab[];
};

export function AppTopBar({
  title,
  description,
  children,
  showSearch,
  searchPlaceholder = "Search…",
  searchValue,
  onSearchChange,
  tabs,
}: AppTopBarProps) {
  const [hash, setHash] = useState("");

  useEffect(() => {
    const read = () => setHash(typeof window !== "undefined" ? window.location.hash : "");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  return (
    <header className="sticky top-14 z-30 border-b border-poseidon-border bg-poseidon-topbar-bg shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl lg:top-0">
      <div className="flex flex-col gap-4 px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-poseidon-text sm:text-3xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-1 max-w-2xl text-sm text-poseidon-muted sm:text-base">
                {description}
              </p>
            ) : null}
          </div>
          {children ? (
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              {children}
            </div>
          ) : null}
        </div>

        {showSearch ? (
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-poseidon-muted-2"
              strokeWidth={2}
              aria-hidden
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full rounded-lg border border-poseidon-border bg-poseidon-bg-2 py-2 pl-10 pr-4 text-sm text-poseidon-text placeholder:text-poseidon-muted-2 focus:border-poseidon-accent/50 focus:outline-none focus:ring-1 focus:ring-poseidon-accent/40"
              aria-label="Search"
            />
          </div>
        ) : null}

        {tabs && tabs.length > 0 ? (
          <nav
            className="flex flex-wrap gap-1 border-t border-poseidon-border/80 pt-4 sm:gap-6"
            aria-label="Section"
          >
            {tabs.map((t, i) => {
              const active =
                hash === `#${t.id}` ||
                (t.activeWhenHashPrefix != null &&
                  hash.startsWith(t.activeWhenHashPrefix)) ||
                (hash === "" && i === 0);
              return (
                <Link
                  key={t.id}
                  href={t.href}
                  scroll={false}
                  className={`border-b-2 pb-2 font-mono text-xs uppercase tracking-wider transition sm:text-sm ${
                    active
                      ? "border-poseidon-accent font-semibold text-poseidon-accent"
                      : "border-transparent text-poseidon-muted hover:text-poseidon-text"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>
        ) : null}
      </div>
    </header>
  );
}
