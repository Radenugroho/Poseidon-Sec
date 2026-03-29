export const primaryNav = [
  { href: "/", label: "New scan", icon: "scan" as const },
  { href: "/audits", label: "History", icon: "history" as const },
] as const;

export function isPrimaryNavActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/audits") {
    return pathname.startsWith("/audits") || pathname.startsWith("/audit");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
