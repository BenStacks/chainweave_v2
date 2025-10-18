import type { SupportedChain } from '@/types/web3';

export const SUPPORTED_CHAINS: SupportedChain[] = [
  {
    chainId: 7001,
    name: 'ZetaChain Athens',
    explorerUrl: 'https://athens3.explorer.zetachain.com/tx/',
    icon: '/logos/zetachain-logo.svg',
    colorHex: '#00D4FF',
    rpcUrl: 'https://zetachain-athens-evm.blockpi.network/v1/rpc/public',
  },
  {
    chainId: 11155111,
    name: 'Ethereum Sepolia',
    explorerUrl: 'https://sepolia.etherscan.io/tx/',
    icon: '/logos/ethereum-logo.svg',
    colorHex: '#3457D5',
    rpcUrl: 'https://rpc.sepolia.org',
  },
  {
    chainId: 84532,
    name: 'Base Sepolia',
    explorerUrl: 'https://sepolia.basescan.org/tx/',
    icon: '/logos/base-logo.svg',
    colorHex: '#0052FF',
    rpcUrl: 'https://sepolia.base.org',
  },
  {
    chainId: 97,
    name: 'BSC Testnet',
    explorerUrl: 'https://testnet.bscscan.com/tx/',
    icon: '/logos/bsc-logo.svg',
    colorHex: '#E1A411',
    rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545',
  },
  {
    chainId: 80002,
    name: 'Polygon Amoy',
    explorerUrl: 'https://amoy.polygonscan.com/tx/',
    icon: '/logos/polygon-logo.svg',
    colorHex: '#692BD7',
    rpcUrl: 'https://rpc-amoy.polygon.technology',
  },
];

export const SUPPORTED_CHAIN_IDS = SUPPORTED_CHAINS.map(chain => chain.chainId);

export const ZETACHAIN_ATHENS = SUPPORTED_CHAINS[0];

// Contract Addresses
export const CONTRACT_ADDRESSES = {
  CHAINWEAVE: process.env.NEXT_PUBLIC_CHAINWEAVE_CONTRACT_ADDRESS || '',
  GATEWAY: process.env.NEXT_PUBLIC_GATEWAY_ADDRESS || '0x6c533f7fe93fae114d0954697069df33c9b74fd7',
};

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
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
