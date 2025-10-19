import { useState, useCallback } from "react";
import { Account, parseEther, encodeFunctionData } from "viem";
import {
  createDelegation,
  Implementation,
} from "@metamask/delegation-toolkit";
import { getBundlerClient } from "./useSmartAccount";

interface DelegationParams {
  delegator: Account; // The user's Smart Account
  delegate: Account; // The session key or delegated account
  chainId: number;
  contractAddress: string; // ChainWeaveNFT contract address
  permissions: DelegationPermissions;
}

interface DelegationPermissions {
  allowedFunctions: string[]; // e.g., ["mintNFT", "batchMintNFT"]
  valueLimit?: bigint; // Maximum ETH value per transaction
  expiryTimestamp?: number; // When delegation expires (Unix timestamp)
  maxCalls?: number; // Maximum number of calls allowed
}

interface UseDelegationReturn {
  delegation: any | null;
  isCreating: boolean;
  error: string | null;
  createMintDelegation: (params: DelegationParams) => Promise<string | null>;
  redeemDelegation: (
    delegationData: any,
    to: string,
    tokenUri: string
  ) => Promise<string | null>;
  clearError: () => void;
}

/**
 * Hook for creating and redeeming delegations for gasless NFT minting
 *
 * @description Uses MetaMask Delegation Framework (ERC-7710)
 * Allows users to grant permission for gasless minting via session keys
 */
export function useDelegation(): UseDelegationReturn {
  const [delegation, setDelegation] = useState<any | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Create a delegation for NFT minting
   * @param params - Delegation parameters
   * @returns Delegation signature or null
   */
  const createMintDelegation = useCallback(
    async (params: DelegationParams): Promise<string | null> => {
      setIsCreating(true);
      setError(null);

      try {
        const {
          delegator,
          delegate,
          chainId,
          contractAddress,
          permissions,
        } = params;

        // Create caveat enforcers for permission control
        const caveats = [];

        // Caveat 1: Allowed function selectors
        if (permissions.allowedFunctions.length > 0) {
          // Get function selectors for allowed functions
          const allowedSelectors = permissions.allowedFunctions.map(
            (funcName) => {
              // You'll need to import the ABI and generate selectors
              // For now, using placeholder - replace with actual selectors
              if (funcName === "mintNFT") {
                return "0x"; // Replace with actual mintNFT selector
              }
              if (funcName === "batchMintNFT") {
                return "0x"; // Replace with actual batchMintNFT selector
              }
              return "0x";
            }
          );

          caveats.push({
            enforcer: "0x", // AllowedFunctionsEnforcer address (deploy this)
            terms: encodeFunctionData({
              abi: [
                {
                  name: "setAllowedFunctions",
                  type: "function",
                  inputs: [{ name: "selectors", type: "bytes4[]" }],
                },
              ],
              functionName: "setAllowedFunctions",
              args: [allowedSelectors],
            }),
          });
        }

        // Caveat 2: Value limit (if specified)
        if (permissions.valueLimit) {
          caveats.push({
            enforcer: "0x", // ValueLimitEnforcer address
            terms: encodeFunctionData({
              abi: [
                {
                  name: "setValueLimit",
                  type: "function",
                  inputs: [{ name: "limit", type: "uint256" }],
                },
              ],
              functionName: "setValueLimit",
              args: [permissions.valueLimit],
            }),
          });
        }

        // Caveat 3: Timestamp expiry
        const expiry =
          permissions.expiryTimestamp ||
          Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60; // Default: 7 days

        caveats.push({
          enforcer: "0x", // TimestampEnforcer address
          terms: encodeFunctionData({
            abi: [
              {
                name: "setExpiry",
                type: "function",
                inputs: [{ name: "timestamp", type: "uint256" }],
              },
            ],
            functionName: "setExpiry",
            args: [BigInt(expiry)],
          }),
        });

        // Create the delegation using MetaMask Delegation Toolkit
        const delegationData = await createDelegation({
          delegator: delegator.address,
          delegate: delegate.address,
          authority: "0x", // Root authority (no parent delegation)
          caveats,
          salt: BigInt(Math.floor(Math.random() * 1000000)), // Random salt
          signature: "0x", // Will be signed
        });

        console.log("✅ Delegation created:", delegationData);

        setDelegation(delegationData);
        return delegationData.signature;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to create delegation";
        setError(errorMessage);
        console.error("❌ Delegation creation error:", err);
        return null;
      } finally {
        setIsCreating(false);
      }
    },
    []
  );

  /**
   * Redeem a delegation to mint an NFT (gasless)
   * @param delegationData - The delegation data
   * @param to - Address to mint NFT to
   * @param tokenUri - IPFS URI for NFT metadata
   * @returns Transaction hash or null
   */
  const redeemDelegation = useCallback(
    async (
      delegationData: any,
      to: string,
      tokenUri: string
    ): Promise<string | null> => {
      try {
        // TODO: Implement delegation redemption using bundler
        // This will use sendUserOperationWithDelegation from bundler client

        console.log("🔄 Redeeming delegation for gasless mint...");

        // Get bundler client (you'll need to pass chainId)
        // const bundlerClient = getBundlerClient(chainId);

        // const userOpHash = await bundlerClient.sendUserOperationWithDelegation({
        //   account: sessionAccount,
        //   calls: [{
        //     to: contractAddress,
        //     data: encodeFunctionData({
        //       abi: ChainWeaveNFTABI,
        //       functionName: "mintNFT",
        //       args: [to, tokenUri],
        //     }),
        //     value: 0n,
        //     permissionsContext: delegationData.context,
        //     delegationManager: delegationData.delegationManager,
        //   }],
        //   maxFeePerGas: 1n,
        //   maxPriorityFeePerGas: 1n,
        // });

        // return userOpHash;

        console.log("⚠️ Redemption not fully implemented yet");
        return null;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to redeem delegation";
        setError(errorMessage);
        console.error("❌ Delegation redemption error:", err);
        return null;
      }
    },
    []
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    delegation,
    isCreating,
    error,
    createMintDelegation,
    redeemDelegation,
    clearError,
  };
}

/**
 * Utility: Create a session key for delegated minting
 * @returns New session key account
 */
export function createSessionKey() {
  // Generate a new private key for the session
  const privateKey = `0x${Array.from({ length: 64 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join("")}`;

  // Convert to Account type (you'll need to use viem's privateKeyToAccount)
  // This is a placeholder - replace with actual implementation
  return {
    privateKey,
    // account: privateKeyToAccount(privateKey)
  };
}

/**
 * Utility: Encode delegation context for redemption
 * @param delegations - Array of delegation objects
 * @returns Encoded permissions context
 */
export function encodeDelegationContext(delegations: any[]): `0x${string}` {
  // This encodes delegations according to ERC-7710
  // Placeholder implementation - needs actual encoding logic
  return "0x" as `0x${string}`;
}
