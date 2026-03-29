"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FilePlus2,
  HelpCircle,
  History,
  X,
} from "lucide-react";
import { AuthMethodButtons } from "@/components/AuthMethodButtons";
import { isPrivyConfigured } from "@/lib/privy-env";
import { isPrimaryNavActive, primaryNav } from "@/lib/nav";
import { siteConfig } from "@/lib/site-config";

const icons = {
  scan: FilePlus2,
  history: History,
} as const;

type AppSidebarProps = {
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  onNavigate?: () => void;
  showClose?: boolean;
  onClose?: () => void;
};

export function AppSidebar({
  collapsed = false,
  onToggleCollapsed,
  onNavigate,
  showClose,
  onClose,
}: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col border-r border-poseidon-sidebar-border bg-poseidon-sidebar poseidon-sidebar-shadow">
      <div
        className={`flex items-start justify-between gap-2 pb-6 pt-8 lg:pt-10 ${collapsed ? "px-2 lg:flex-col lg:items-center lg:justify-start lg:px-2" : "px-4"}`}
      >
        <Link
          href="/"
          className={`min-w-0 ${collapsed ? "" : "flex-1"}`}
          onClick={onNavigate}
          title={siteConfig.productName}
        >
          <div
            className={`flex items-start gap-3 ${collapsed ? "lg:flex-col lg:items-center lg:gap-2" : ""}`}
          >
            <Image
              src="/logo-trident.png"
              alt=""
              width={56}
              height={56}
              className="mt-0.5 h-7 w-7 shrink-0 object-contain"
              priority
            />
            <div className={collapsed ? "lg:hidden" : ""}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-[1.45rem] font-semibold tracking-tight text-white">
                  {siteConfig.name}
                  <span className="text-poseidon-accent">.</span>
                </span>
                <span className="rounded-full border border-poseidon-accent/40 bg-poseidon-accent-dim px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-poseidon-accent">
                  Beta
                </span>
              </div>
              <p className="mt-1.5 text-xs text-poseidon-muted">
                {siteConfig.toolSubtitle}
              </p>
            </div>
          </div>
        </Link>
        <div
          className={`flex items-center gap-1 ${collapsed ? "lg:flex-col lg:self-center" : ""}`}
        >
          {onToggleCollapsed ? (
            <button
              type="button"
              className={`hidden rounded-md p-1.5 text-poseidon-muted transition hover:bg-poseidon-surface-elevated hover:text-poseidon-text lg:flex ${collapsed ? "lg:mt-1" : ""}`}
              aria-pressed={collapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={onToggleCollapsed}
            >
              {collapsed ? (
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              )}
            </button>
          ) : null}
          {showClose ? (
            <button
              type="button"
              className="rounded-md p-2 text-poseidon-muted transition hover:bg-poseidon-surface-elevated hover:text-poseidon-text lg:hidden"
              aria-label="Close menu"
              onClick={onClose}
            >
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </button>
          ) : null}
        </div>
      </div>

      <nav
        className={`flex flex-1 flex-col gap-1.5 ${collapsed ? "px-1 lg:px-2" : "px-3"}`}
        aria-label="Primary"
      >
        {primaryNav.map((item) => {
          const Icon = icons[item.icon];
          const active = isPrimaryNavActive(item.href, pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-full py-2.5 text-sm font-medium transition-colors ${
                collapsed ? "px-2 lg:justify-center lg:px-0" : "px-4"
              } ${
                active
                  ? "bg-poseidon-surface-elevated text-poseidon-text shadow-inner shadow-black/20 ring-1 ring-white/5"
                  : "text-poseidon-muted hover:bg-poseidon-surface-elevated/60 hover:text-poseidon-text"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0 opacity-90" strokeWidth={1.75} />
              <span className={collapsed ? "lg:sr-only" : ""}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div
        className={`mt-auto space-y-4 pb-8 pt-4 ${collapsed ? "px-2 lg:px-2" : "px-3"}`}
      >
        <div className={collapsed ? "lg:hidden" : ""}>
          <p className="mb-2 text-[11px] font-medium text-poseidon-muted-2">
            Account required.
          </p>
          {!isPrivyConfigured ? (
            <p className="mb-2 text-[10px] leading-snug text-poseidon-muted-2">
              Add <span className="font-mono">NEXT_PUBLIC_PRIVY_APP_ID</span> for Google and GitHub sign-in.
            </p>
          ) : null}
          <AuthMethodButtons dense />
        </div>

        <div
          className={`rounded-2xl border border-poseidon-border bg-poseidon-surface-elevated/70 p-4 ${collapsed ? "lg:hidden" : ""}`}
        >
          <p className="font-display text-sm font-semibold text-poseidon-text">
            Get an official audit
          </p>
          <a
            href={siteConfig.links.requestAudit}
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-poseidon-accent transition hover:text-poseidon-text"
          >
            Visit {siteConfig.name}
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
          </a>
        </div>

        <div
          className={`flex flex-col gap-1 border-t border-poseidon-sidebar-border pt-4 ${collapsed ? "lg:space-y-2" : ""}`}
        >
          <a
            href={siteConfig.links.documentation}
            className={`flex items-center gap-2 rounded-lg py-2 font-mono text-[11px] text-poseidon-muted transition hover:text-poseidon-text ${
              collapsed ? "px-1 lg:justify-center lg:px-0" : "px-2"
            }`}
            onClick={onNavigate}
            title="Documentation"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span className={collapsed ? "lg:sr-only" : ""}>Documentation</span>
          </a>
          <a
            href={siteConfig.links.support}
            className={`flex items-center gap-2 rounded-lg py-2 font-mono text-[11px] text-poseidon-muted transition hover:text-poseidon-text ${
              collapsed ? "px-1 lg:justify-center lg:px-0" : "px-2"
            }`}
            onClick={onNavigate}
            title="Support"
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span className={collapsed ? "lg:sr-only" : ""}>Support</span>
          </a>
          <a
            href={siteConfig.links.terms}
            className={`py-1.5 text-[11px] text-poseidon-muted transition hover:text-poseidon-text ${
              collapsed ? "px-1 text-center lg:px-0" : "px-2"
            }`}
            onClick={onNavigate}
          >
            Terms &amp; conditions
          </a>
          <a
            href={siteConfig.links.privacy}
            className={`py-1.5 text-[11px] text-poseidon-muted transition hover:text-poseidon-text ${
              collapsed ? "px-1 text-center lg:px-0" : "px-2"
            }`}
            onClick={onNavigate}
          >
            Privacy policy
          </a>
        </div>
      </div>
    </div>
  );
}
