import { useState, useCallback } from "react";
import { type Account, type Address, createPublicClient, http } from "viem";
import { sepolia } from "viem/chains";
import {
  Implementation,
  toMetaMaskSmartAccount,
  type MetaMaskSmartAccount,
} from "@metamask/delegation-toolkit";
import { monadTestnet } from "@/src/config/wagmi";
import { getBundlerClient, getPaymasterClient, getPublicClient } from "@/src/config/bundler";

interface UseSmartAccountReturn {
  smartAccount: MetaMaskSmartAccount<Implementation> | null;
  isLoading: boolean;
  isDeployed: boolean;
  error: string | null;
  createSmartAccount: (signer: Account, chainId: number) => Promise<MetaMaskSmartAccount<Implementation> | null>;
  deploySmartAccount: () => Promise<string | null>;
  checkDeployment: () => Promise<boolean>;
  disconnectSmartAccount: () => void;
}

/**
 * Hook for creating and managing MetaMask Smart Accounts
 *
 * Follows official MetaMask Delegation Toolkit patterns
 * Supports Hybrid implementation (EOA + passkeys)
 */
export function useSmartAccount(): UseSmartAccountReturn {
  const [smartAccount, setSmartAccount] = useState<MetaMaskSmartAccount<Implementation> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeployed, setIsDeployed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Create a Hybrid Smart Account
   * @param signer - The EOA signer (from wallet or Web3Auth)
   * @param chainId - Chain ID (11155111 for Sepolia, 10143 for Monad)
   */
  const createSmartAccount = useCallback(
    async (signer: Account, chainId: number): Promise<MetaMaskSmartAccount<Implementation> | null> => {
      setIsLoading(true);
      setError(null);

      try {
        console.log("🔑 Creating Smart Account for:", signer.address, "on chain:", chainId);

        // Get public client for the chain
        const publicClient = getPublicClient(chainId);

        // Create Hybrid Smart Account
        // Hybrid = EOA owner + optional passkey signers
        const account = await toMetaMaskSmartAccount({
          client: publicClient,
          implementation: Implementation.Hybrid,
          deployParams: [
            signer.address, // owner address
            [], // passkey IDs (empty for EOA-only)
            [], // passkey public keys X (empty for EOA-only)
            [], // passkey public keys Y (empty for EOA-only)
          ],
          deploySalt: "0x", // Empty salt for deterministic deployment
          signer: { account: signer },
        });

        console.log("✅ Smart Account created:", account.address);
        console.log("   Implementation:", account.implementation);

        setSmartAccount(account);

        // Check if already deployed
        const deployed = await checkDeploymentStatus(account, publicClient);
        setIsDeployed(deployed);

        return account;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to create Smart Account";
        setError(errorMessage);
        console.error("❌ Smart Account creation error:", err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /**
   * Check if Smart Account is deployed on-chain
   */
  const checkDeployment = useCallback(async (): Promise<boolean> => {
    if (!smartAccount) {
      console.warn("No smart account to check");
      return false;
    }

    try {
      const publicClient = smartAccount.client;
      const deployed = await checkDeploymentStatus(smartAccount, publicClient);
      setIsDeployed(deployed);
      return deployed;
    } catch (error) {
      console.error("Error checking deployment:", error);
      return false;
    }
  }, [smartAccount]);

  /**
   * Deploy Smart Account manually
   * Note: Usually auto-deploys on first UserOperation
   */
  const deploySmartAccount = useCallback(async (): Promise<string | null> => {
    if (!smartAccount) {
      setError("No smart account to deploy");
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("🚀 Deploying Smart Account:", smartAccount.address);

      // Get factory args for deployment
      const { factory, factoryData } = await smartAccount.getFactoryArgs();

      if (!factory || !factoryData) {
        console.log("✅ Smart Account already deployed");
        setIsDeployed(true);
        return null;
      }

      // Note: In production, you'd send this through a bundler
      // For now, we let it auto-deploy on first UserOperation
      console.log("📝 Factory:", factory);
      console.log("📝 FactoryData:", factoryData);
      console.log("ℹ️  Smart Account will auto-deploy on first UserOperation");

      setIsDeployed(false);
      return null;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to deploy Smart Account";
      setError(errorMessage);
      console.error("❌ Deployment error:", err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [smartAccount]);

  /**
   * Disconnect and clear Smart Account
   */
  const disconnectSmartAccount = useCallback(() => {
    setSmartAccount(null);
    setIsDeployed(false);
    setError(null);
    console.log("✅ Smart Account disconnected");
  }, []);

  return {
    smartAccount,
    isLoading,
    isDeployed,
    error,
    createSmartAccount,
    deploySmartAccount,
    checkDeployment,
    disconnectSmartAccount,
  };
}

/**
 * Helper: Check if Smart Account is deployed
 */
async function checkDeploymentStatus(
  smartAccount: MetaMaskSmartAccount<Implementation>,
  publicClient: any
): Promise<boolean> {
  try {
    const code = await publicClient.getBytecode({
      address: smartAccount.address as Address,
    });

    const deployed = code !== undefined && code !== "0x";
    console.log(deployed ? "✅ Smart Account is deployed" : "⚠️  Smart Account not deployed yet");

    return deployed;
  } catch (error) {
    console.error("Error checking deployment:", error);
    return false;
  }
}
