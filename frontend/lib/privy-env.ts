/** True when Privy OAuth is configured (inlined at build time from NEXT_PUBLIC_PRIVY_APP_ID). */
export const isPrivyConfigured = Boolean(
  process.env.NEXT_PUBLIC_PRIVY_APP_ID?.trim(),
);

export function getPrivyAppId(): string {
  return process.env.NEXT_PUBLIC_PRIVY_APP_ID?.trim() ?? "";
}
