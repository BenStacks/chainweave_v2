/**
 * Contract addresses for ChainWeave NFT
 * Updated after deployment to each network
 */

export const CHAINWEAVE_NFT_ADDRESSES = {
  // Ethereum Sepolia (Chain ID: 11155111)
  11155111: process.env.NEXT_PUBLIC_CHAINWEAVE_NFT_ETHEREUM || "0xBc0E4fAdcfD447D084C2EC66D5265d7F714eDdCE",

  // Monad Testnet (Chain ID: 10143)
  10143: process.env.NEXT_PUBLIC_CHAINWEAVE_NFT_MONAD || "0x0000000000000000000000000000000000000000",
} as const;

export type SupportedChainId = keyof typeof CHAINWEAVE_NFT_ADDRESSES;

/**
 * Get contract address for a specific chain
 */
export function getContractAddress(chainId: number): string | null {
  return CHAINWEAVE_NFT_ADDRESSES[chainId as SupportedChainId] || null;
}

/**
 * Check if a chain is supported
 */
export function isSupportedChain(chainId: number): chainId is SupportedChainId {
  return chainId in CHAINWEAVE_NFT_ADDRESSES;
}

/**
 * Chain metadata
 */
export const CHAIN_INFO = {
  11155111: {
    name: "Ethereum Sepolia",
    shortName: "Sepolia",
    nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
    blockExplorer: "https://sepolia.etherscan.io",
  },
  10143: {
    name: "Monad Testnet",
    shortName: "Monad",
    nativeCurrency: { name: "MON", symbol: "MON", decimals: 18 },
    blockExplorer: "https://testnet.monadexplorer.com",
  },
} as const;
