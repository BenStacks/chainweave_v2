import { useState, useCallback, useEffect } from "react";
import { createPublicClient, http, Account } from "viem";
import { sepolia } from "viem/chains";
import { createBundlerClient } from "viem/account-abstraction";
import {
  toMetaMaskSmartAccount,
  Implementation,
} from "@metamask/delegation-toolkit";
import { monadTestnet } from "@/config/wagmi";

interface UseSmartAccountReturn {
  smartAccount: any | null;
  isLoading: boolean;
  error: string | null;
  createSmartAccount: (signer: Account, chainId: number) => Promise<void>;
  disconnectSmartAccount: () => void;
}

/**
 * Hook for creating and managing MetaMask Smart Accounts
 *
 * @description Creates Smart Accounts using MetaMask Delegation Toolkit
 * Supports both Ethereum Sepolia and Monad Testnet
 */
export function useSmartAccount(): UseSmartAccountReturn {
  const [smartAccount, setSmartAccount] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Create a new Smart Account for the user
   * @param signer - The signer account (from wallet or Web3Auth)
   * @param chainId - Chain ID (11155111 for Sepolia, 10143 for Monad)
   */
  const createSmartAccount = useCallback(
    async (signer: Account, chainId: number) => {
      setIsLoading(true);
      setError(null);

      try {
        // Select chain config
        const chain = chainId === 11155111 ? sepolia : monadTestnet;
        const rpcUrl =
          chainId === 11155111
            ? process.env.NEXT_PUBLIC_ETHEREUM_SEPOLIA_RPC!
            : process.env.NEXT_PUBLIC_MONAD_TESTNET_RPC!;

        // Create public client for the selected chain
        const publicClient = createPublicClient({
          chain,
          transport: http(rpcUrl),
        });

        // Create MetaMask Smart Account (Hybrid implementation)
        const account = await toMetaMaskSmartAccount({
          client: publicClient,
          implementation: Implementation.Hybrid,
          deployParams: [signer.address, [], [], []], // [owner, initialSigners, initialApprovers, initialDelegations]
          deploySalt: "0x", // Empty salt for deterministic deployment
          signer: { account: signer },
        });

        console.log("✅ Smart Account created:", account.address);

        setSmartAccount(account);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to create Smart Account";
        setError(errorMessage);
        console.error("❌ Smart Account creation error:", err);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /**
   * Disconnect and clear Smart Account
   */
  const disconnectSmartAccount = useCallback(() => {
    setSmartAccount(null);
    setError(null);
    console.log("✅ Smart Account disconnected");
  }, []);

  return {
    smartAccount,
    isLoading,
    error,
    createSmartAccount,
    disconnectSmartAccount,
  };
}

/**
 * Get bundler client for a specific chain
 * @param chainId - Chain ID
 * @returns Bundler client instance
 */
export function getBundlerClient(chainId: number) {
  const chain = chainId === 11155111 ? sepolia : monadTestnet;

  // Get Pimlico bundler URL for the chain
  const bundlerUrl =
    chainId === 11155111
      ? process.env.NEXT_PUBLIC_BUNDLER_RPC_ETHEREUM!
      : process.env.NEXT_PUBLIC_BUNDLER_RPC_MONAD!;

  const publicClient = createPublicClient({
    chain,
    transport: http(),
  });

  const bundlerClient = createBundlerClient({
    client: publicClient,
    transport: http(bundlerUrl),
    // Enable paymaster for gasless transactions
    paymaster: true,
  });

  return bundlerClient;
}

/**
 * Check if a Smart Account is deployed on-chain
 * @param smartAccount - Smart Account instance
 * @returns True if deployed, false otherwise
 */
export async function isSmartAccountDeployed(
  smartAccount: any
): Promise<boolean> {
  try {
    const code = await smartAccount.client.getBytecode({
      address: smartAccount.address,
    });

    // If bytecode exists, account is deployed
    return code !== undefined && code !== "0x";
  } catch (error) {
    console.error("Error checking Smart Account deployment:", error);
    return false;
  }
}

/**
 * Deploy a Smart Account manually (alternative to auto-deploy with first UserOp)
 * @param smartAccount - Smart Account instance
 * @param relayAccount - Account to pay for deployment (EOA or another Smart Account)
 */
export async function deploySmartAccountManually(
  smartAccount: any,
  relayAccount: Account
) {
  try {
    const { factory, factoryData } = await smartAccount.getFactoryArgs();

    console.log("🚀 Deploying Smart Account...");
    console.log("Factory:", factory);

    // Send deployment transaction from relay account
    const hash = await relayAccount.sendTransaction({
      to: factory,
      data: factoryData,
    });

    console.log("✅ Smart Account deployment tx:", hash);
    return hash;
  } catch (error) {
    console.error("❌ Smart Account deployment error:", error);
    throw error;
  }
}
