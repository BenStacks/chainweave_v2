import type { SupportedChain } from '@/types/web3';

export const SUPPORTED_CHAINS: SupportedChain[] = [
  {
    chainId: 11155111,
    name: 'Ethereum Sepolia',
    explorerUrl: 'https://sepolia.etherscan.io/tx/',
    icon: '/logos/ethereum-logo.svg',
    colorHex: '#3457D5',
    rpcUrl: process.env.NEXT_PUBLIC_ETHEREUM_SEPOLIA_RPC || 'https://sepolia.drpc.org',
  },
  {
    chainId: 10143,
    name: 'Monad Testnet',
    explorerUrl: 'https://testnet.monadexplorer.com/tx/',
    icon: '/logos/monad-logo.svg',
    colorHex: '#7C3AED',
    rpcUrl: process.env.NEXT_PUBLIC_MONAD_TESTNET_RPC || 'https://testnet-rpc.monad.xyz',
  },
];

export const SUPPORTED_CHAIN_IDS = SUPPORTED_CHAINS.map(chain => chain.chainId);

export const ETHEREUM_SEPOLIA = SUPPORTED_CHAINS[0];
export const MONAD_TESTNET = SUPPORTED_CHAINS[1];

// Contract Addresses (per chain)
export const CONTRACT_ADDRESSES: Record<number, string> = {
  11155111: process.env.NEXT_PUBLIC_CHAINWEAVE_NFT_ETHEREUM || '0xBc0E4fAdcfD447D084C2EC66D5265d7F714eDdCE',
  10143: process.env.NEXT_PUBLIC_CHAINWEAVE_NFT_MONAD || '0x8D845bAb6cCaE67f0F60453e4e736d48D925f167',
};

// Bundler URLs for Smart Accounts
export const BUNDLER_URLS: Record<number, string> = {
  11155111: process.env.NEXT_PUBLIC_BUNDLER_RPC_ETHEREUM || '',
  10143: process.env.NEXT_PUBLIC_BUNDLER_RPC_MONAD || '',
};

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_BACKEND_URL ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1` : 'http://localhost:3001/api/v1',
  ENDPOINTS: {
    // Authentication
    WALLET_AUTHENTICATE: '/auth/authenticate',
    WALLET_REGISTER: '/auth/register',
    WALLET_LOGIN: '/auth/login',
    REFRESH_TOKEN: '/auth/refresh',
    
    // AI Generation
    AI_GENERATE: '/ai/generate',
    AI_MODELS: '/ai/models',
    
    // IPFS Operations
    IPFS_UPLOAD: '/ipfs/upload',
    IPFS_UPLOAD_METADATA: '/ipfs/upload-metadata',
    IPFS_GET: '/ipfs/get',
    
    // NFT Operations
    NFT_MINT: '/nft/mint',
    NFT_METADATA: '/nft/metadata',
    NFT_USER: '/nft/user',
    NFT_TRANSFER: '/nft/transfer',
    
    // Collections
    COLLECTIONS: '/collections',
    COLLECTION_DETAIL: '/collections',
    
    // Analytics
    ANALYTICS_STATS: '/analytics/stats',
    ANALYTICS_USER: '/analytics/user',
    
    // System
    HEALTH: '/health',
    ADMIN_STATS: '/admin/stats',
  },
};

// Gas Settings
export const GAS_LIMITS = {
  REQUEST_NFT: 1000000,
  APPROVE_TOKEN: 100000,
  TRANSFER: 50000,
};

// UI Constants
export const UI_CONFIG = {
  MAX_PROMPT_LENGTH: 500,
  SUPPORTED_IMAGE_FORMATS: ['image/jpeg', 'image/png', 'image/webp'],
  DEFAULT_NFT_ROYALTY: 500, // 5%
};
