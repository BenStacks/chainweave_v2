/**
 * Bundler and Paymaster Client Configuration
 * For ERC-4337 Smart Account UserOperations
 */

import { createPublicClient, http } from "viem";
import { createBundlerClient, createPaymasterClient } from "viem/account-abstraction";
import { sepolia } from "viem/chains";
import { monadTestnet } from "@/src/config/wagmi";

// Ethereum Sepolia clients
const sepoliaPublicClient = createPublicClient({
  chain: sepolia,
  transport: http(process.env.NEXT_PUBLIC_ETHEREUM_SEPOLIA_RPC || "https://sepolia.drpc.org"),
});

export const sepoliaBundlerClient = createBundlerClient({
  client: sepoliaPublicClient,
  transport: http(
    process.env.NEXT_PUBLIC_BUNDLER_RPC_ETHEREUM ||
    `https://api.pimlico.io/v2/11155111/rpc?apikey=${process.env.NEXT_PUBLIC_PIMLICO_API_KEY}`
  ),
});

export const sepoliaPaymasterClient = createPaymasterClient({
  transport: http(
    process.env.NEXT_PUBLIC_BUNDLER_RPC_ETHEREUM ||
    `https://api.pimlico.io/v2/11155111/rpc?apikey=${process.env.NEXT_PUBLIC_PIMLICO_API_KEY}`
  ),
});

// Monad Testnet clients
const monadPublicClient = createPublicClient({
  chain: monadTestnet,
  transport: http(process.env.NEXT_PUBLIC_MONAD_TESTNET_RPC || "https://testnet-rpc.monad.xyz"),
});

export const monadBundlerClient = createBundlerClient({
  client: monadPublicClient,
  transport: http(
    process.env.NEXT_PUBLIC_BUNDLER_RPC_MONAD ||
    `https://api.pimlico.io/v2/10143/rpc?apikey=${process.env.NEXT_PUBLIC_PIMLICO_API_KEY}`
  ),
});

export const monadPaymasterClient = createPaymasterClient({
  transport: http(
    process.env.NEXT_PUBLIC_BUNDLER_RPC_MONAD ||
    `https://api.pimlico.io/v2/10143/rpc?apikey=${process.env.NEXT_PUBLIC_PIMLICO_API_KEY}`
  ),
});

/**
 * Get bundler client for a specific chain
 */
export function getBundlerClient(chainId: number) {
  switch (chainId) {
    case 11155111:
      return sepoliaBundlerClient;
    case 10143:
      return monadBundlerClient;
    default:
      throw new Error(`Unsupported chain ID: ${chainId}`);
  }
}

/**
 * Get paymaster client for a specific chain
 */
export function getPaymasterClient(chainId: number) {
  switch (chainId) {
    case 11155111:
      return sepoliaPaymasterClient;
    case 10143:
      return monadPaymasterClient;
    default:
      throw new Error(`Unsupported chain ID: ${chainId}`);
  }
}

/**
 * Get public client for a specific chain
 */
export function getPublicClient(chainId: number) {
  switch (chainId) {
    case 11155111:
      return sepoliaPublicClient;
    case 10143:
      return monadPublicClient;
    default:
      throw new Error(`Unsupported chain ID: ${chainId}`);
  }
}
