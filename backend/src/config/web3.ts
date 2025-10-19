/**
 * Web3 Configuration
 *
 * Providers for Ethereum Sepolia and Monad Testnet
 */

import { ethers } from "ethers";
import dotenv from "dotenv";
import logger from "../utils/logger";

dotenv.config();

// Chain IDs
export const CHAIN_IDS = {
  ETHEREUM_SEPOLIA: 11155111,
  MONAD_TESTNET: 10143,
} as const;

// Contract addresses
export const CONTRACT_ADDRESSES = {
  [CHAIN_IDS.ETHEREUM_SEPOLIA]:
    process.env.CHAINWEAVE_NFT_ETHEREUM || "0xBc0E4fAdcfD447D084C2EC66D5265d7F714eDdCE",
  [CHAIN_IDS.MONAD_TESTNET]:
    process.env.CHAINWEAVE_NFT_MONAD || "0x0000000000000000000000000000000000000000",
} as const;

// RPC URLs
const RPC_URLS = {
  [CHAIN_IDS.ETHEREUM_SEPOLIA]:
    process.env.ETHEREUM_SEPOLIA_RPC || "https://sepolia.drpc.org",
  [CHAIN_IDS.MONAD_TESTNET]:
    process.env.MONAD_TESTNET_RPC || "https://testnet-rpc.monad.xyz",
} as const;

/**
 * Get provider for a specific chain
 */
export function getProvider(chainId: number): ethers.JsonRpcProvider {
  const rpcUrl = RPC_URLS[chainId as keyof typeof RPC_URLS];

  if (!rpcUrl) {
    throw new Error(`No RPC URL configured for chain ID: ${chainId}`);
  }

  return new ethers.JsonRpcProvider(rpcUrl);
}

/**
 * Get signer for backend operations (using deployer private key)
 */
export function getSigner(chainId: number): ethers.Wallet {
  const privateKey = process.env.DEPLOYER_PRIVATE_KEY;

  if (!privateKey) {
    throw new Error("DEPLOYER_PRIVATE_KEY not set in environment");
  }

  const provider = getProvider(chainId);
  return new ethers.Wallet(privateKey, provider);
}

/**
 * Get contract instance
 */
export function getContract(
  chainId: number,
  abi: any[],
  withSigner = false
): ethers.Contract {
  const address = CONTRACT_ADDRESSES[chainId as keyof typeof CONTRACT_ADDRESSES];

  if (!address || address === "0x0000000000000000000000000000000000000000") {
    throw new Error(`Contract not deployed on chain ID: ${chainId}`);
  }

  if (withSigner) {
    const signer = getSigner(chainId);
    return new ethers.Contract(address, abi, signer);
  }

  const provider = getProvider(chainId);
  return new ethers.Contract(address, abi, provider);
}

/**
 * Verify chain is supported
 */
export function isSupportedChain(chainId: number): boolean {
  return chainId in CONTRACT_ADDRESSES;
}

/**
 * Get chain name
 */
export function getChainName(chainId: number): string {
  switch (chainId) {
    case CHAIN_IDS.ETHEREUM_SEPOLIA:
      return "Ethereum Sepolia";
    case CHAIN_IDS.MONAD_TESTNET:
      return "Monad Testnet";
    default:
      return "Unknown Chain";
  }
}

// Initialize and test providers
export async function initializeProviders(): Promise<void> {
  try {
    logger.info("Initializing Web3 providers...");

    // Test Ethereum Sepolia
    try {
      const ethProvider = getProvider(CHAIN_IDS.ETHEREUM_SEPOLIA);
      const ethNetwork = await ethProvider.getNetwork();
      logger.info(`✅ Ethereum Sepolia connected (Chain ID: ${ethNetwork.chainId})`);
    } catch (error) {
      logger.error("❌ Failed to connect to Ethereum Sepolia:", error);
    }

    // Test Monad Testnet
    try {
      const monadProvider = getProvider(CHAIN_IDS.MONAD_TESTNET);
      const monadNetwork = await monadProvider.getNetwork();
      logger.info(`✅ Monad Testnet connected (Chain ID: ${monadNetwork.chainId})`);
    } catch (error) {
      logger.warn("⚠️  Monad Testnet connection failed (may not be deployed yet)");
    }

    logger.info("Web3 providers initialized successfully");
  } catch (error) {
    logger.error("Error initializing Web3 providers:", error);
    throw error;
  }
}

export default {
  getProvider,
  getSigner,
  getContract,
  isSupportedChain,
  getChainName,
  initializeProviders,
  CHAIN_IDS,
  CONTRACT_ADDRESSES,
};
