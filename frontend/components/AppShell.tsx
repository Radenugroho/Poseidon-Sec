"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Hash, Menu } from "lucide-react";
import { AppSidebar } from "@/components/AppSidebar";
import { siteConfig } from "@/lib/site-config";

const SIDEBAR_COLLAPSED_KEY = "poseidon-sidebar-collapsed";
const SIDEBAR_COLLAPSED_EVENT = "poseidon-sidebar-collapsed-change";

type AppShellProps = {
  children: React.ReactNode;
};

function readSidebarCollapsedSnapshot() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribeSidebarCollapsed(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(SIDEBAR_COLLAPSED_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(SIDEBAR_COLLAPSED_EVENT, onStoreChange);
  };
}

export function AppShell({ children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarCollapsed = useSyncExternalStore(
    subscribeSidebarCollapsed,
    readSidebarCollapsedSnapshot,
    () => false,
  );

  const close = useCallback(() => setMobileOpen(false), []);

  const toggleSidebarCollapsed = useCallback(() => {
    const next = !sidebarCollapsed;
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      window.dispatchEvent(new Event(SIDEBAR_COLLAPSED_EVENT));
    } catch {
      /* ignore */
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, close]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const sidebarMode = sidebarCollapsed ? "collapsed" : "expanded";

  return (
    <div
      className="flex min-h-0 flex-1 flex-col lg:flex-row"
      data-sidebar={sidebarMode}
    >
      <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-3 border-b border-poseidon-border bg-poseidon-bg/90 px-4 backdrop-blur-md lg:hidden">
        <button
          type="button"
          className="poseidon-focus inline-flex items-center justify-center rounded-md p-2 text-poseidon-muted transition hover:bg-poseidon-surface-elevated hover:text-poseidon-text"
          aria-expanded={mobileOpen}
          aria-controls="app-sidebar"
          aria-label="Open menu"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Hash
            className="h-6 w-6 shrink-0 text-poseidon-accent"
            strokeWidth={2.25}
            aria-hidden
          />
          <span className="truncate font-display text-base font-semibold tracking-tight text-poseidon-text">
            {siteConfig.name}
            <span className="text-poseidon-accent">.</span>
          </span>
          <span className="shrink-0 rounded-full border border-poseidon-accent/40 bg-poseidon-accent-dim px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-poseidon-accent">
            Beta
          </span>
        </div>
      </header>

      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          aria-label="Close menu"
          onClick={close}
        />
      ) : null}

      <aside
        id="app-sidebar"
        className={`fixed left-0 top-0 z-50 h-full w-64 max-w-[85vw] transition-[transform,width] duration-200 ease-out lg:w-[var(--app-sidebar-w)] lg:max-w-none lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <AppSidebar
          collapsed={sidebarCollapsed}
          onNavigate={close}
          onToggleCollapsed={toggleSidebarCollapsed}
          showClose
          onClose={close}
        />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col transition-[padding] duration-200 ease-out lg:pl-[var(--app-sidebar-w)]">
        {children}
      </div>
    </div>
  );
}
