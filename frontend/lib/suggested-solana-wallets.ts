/** Popular Solana browser wallets — install links when not detected via Wallet Standard. */
export type SuggestedSolanaWallet = {
  id: string;
  name: string;
  url: string;
  /** Extra tokens matched by search (lowercase). */
  searchText: string;
};

export const SUGGESTED_SOLANA_WALLETS: readonly SuggestedSolanaWallet[] = [
  {
    id: "phantom",
    name: "Phantom",
    url: "https://phantom.app/download",
    searchText: "phantom",
  },
  {
    id: "solflare",
    name: "Solflare",
    url: "https://solflare.com/download",
    searchText: "solflare",
  },
  {
    id: "backpack",
    name: "Backpack",
    url: "https://backpack.app",
    searchText: "backpack xnft",
  },
  {
    id: "metamask",
    name: "MetaMask",
    url: "https://metamask.io/download/",
    searchText: "metamask mm",
  },
  {
    id: "okx",
    name: "OKX Wallet",
    url: "https://www.okx.com/web3",
    searchText: "okx okex",
  },
  {
    id: "core",
    name: "Core (Ava Labs)",
    url: "https://core.app",
    searchText: "core avalanche avax",
  },
  {
    id: "trust",
    name: "Trust Wallet",
    url: "https://trustwallet.com/download",
    searchText: "trust tw",
  },
  {
    id: "coinbase",
    name: "Coinbase Wallet",
    url: "https://www.coinbase.com/wallet/downloads",
    searchText: "coinbase cb",
  },
  {
    id: "bitget",
    name: "Bitget Wallet",
    url: "https://web3.bitget.com",
    searchText: "bitget",
  },
  {
    id: "ledger",
    name: "Ledger Live",
    url: "https://www.ledger.com/ledger-live",
    searchText: "ledger hardware",
  },
];

export function suggestionMatchesSearch(
  s: SuggestedSolanaWallet,
  queryLower: string,
): boolean {
  if (!queryLower) return true;
  const hay = `${s.name} ${s.searchText}`.toLowerCase();
  return hay.includes(queryLower);
}

export function isSuggestedWalletInstalled(
  s: SuggestedSolanaWallet,
  connectors: readonly { name: string }[],
): boolean {
  const needle = s.name.toLowerCase();
  const idNeedle = s.id.toLowerCase();
  return connectors.some((c) => {
    const n = c.name.toLowerCase();
    return (
      n.includes(needle) ||
      needle.includes(n) ||
      n.includes(idNeedle) ||
      (idNeedle === "okx" && n.includes("okx"))
    );
  });
}
