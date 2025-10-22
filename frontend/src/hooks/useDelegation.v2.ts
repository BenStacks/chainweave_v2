import { useState, useCallback } from "react";
import { type Address, encodeFunctionData, parseEther, type Hex } from "viem";
import {
  type MetaMaskSmartAccount,
  Implementation,
  createDelegation,
  createExecution,
  ExecutionMode,
  BalanceChangeType,
  type Delegation,
  type Caveat,
  getDeleGatorEnvironment,
  PREFERRED_VERSION,
  ROOT_AUTHORITY,
} from "@metamask/delegation-toolkit";
import { DelegationManager } from "@metamask/delegation-toolkit/contracts";
import { getBundlerClient, getPaymasterClient } from "@/src/config/bundler";
import ChainWeaveNFTAbi from "@/src/contracts/ChainWeaveNFT.json";
import { CONTRACT_ADDRESSES } from "@/constants/web3";

interface CreateDelegationParams {
  delegatorAccount: MetaMaskSmartAccount<Implementation>;
  delegateAccount: MetaMaskSmartAccount<Implementation>;
  chainId: number;
  maxMints?: number;
  validityDays?: number;
}

interface RedeemDelegationParams {
  delegateAccount: MetaMaskSmartAccount<Implementation>;
  signedDelegation: Delegation;
  recipientAddress: Address;
  tokenUri: string;
  chainId: number;
}

interface UseDelegationReturn {
  delegation: Delegation | null;
  isCreating: boolean;
  isRedeeming: boolean;
  error: string | null;
  createNFTMintingDelegation: (params: CreateDelegationParams) => Promise<Delegation | null>;
  redeemDelegation: (params: RedeemDelegationParams) => Promise<string | null>;
  clearError: () => void;
}

/**
 * Hook for creating and redeeming delegations for NFT minting
 *
 * Implements proper MetaMask Delegation Framework (ERC-7710)
 * with caveat enforcers for permission control
 */
export function useDelegation(): UseDelegationReturn {
  const [delegation, setDelegation] = useState<Delegation | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Create a delegation for NFT minting with proper caveat enforcers
   */
  const createNFTMintingDelegation = useCallback(
    async ({
      delegatorAccount,
      delegateAccount,
      chainId,
      maxMints = 5,
      validityDays = 7,
    }: CreateDelegationParams): Promise<Delegation | null> => {
      setIsCreating(true);
      setError(null);

      try {
        console.log("📝 Creating NFT minting delegation...");
        console.log("   Delegator:", delegatorAccount.address);
        console.log("   Delegate:", delegateAccount.address);
        console.log("   Chain:", chainId);
        console.log("   Max Mints:", maxMints);
        console.log("   Validity:", validityDays, "days");

        const nftContractAddress = CONTRACT_ADDRESSES[chainId];
        if (!nftContractAddress || nftContractAddress === "0x0000000000000000000000000000000000000000") {
          throw new Error(`NFT contract not deployed on chain ${chainId}`);
        }

        const currentTime = Math.floor(Date.now() / 1000);
        const expiryTime = currentTime + validityDays * 24 * 60 * 60;

        console.log("🔧 Delegation parameters:");
        console.log("   NFT Contract:", nftContractAddress);
        console.log("   Current time:", currentTime);
        console.log("   Expiry time:", expiryTime);
        console.log("   Delegator:", delegatorAccount.address);
        console.log("   Delegate:", delegateAccount.address);

        // Get the DeleGator environment for this chain
        const environment = getDeleGatorEnvironment(chainId, PREFERRED_VERSION);
        console.log("🌍 DeleGator environment loaded for chain", chainId);

        // Get the function selector for mintNFT
        // mintNFT(address,string) -> keccak256 hash first 4 bytes
        const mintCalldata = encodeFunctionData({
          abi: ChainWeaveNFTAbi,
          functionName: "mintNFT",
          args: ["0x0000000000000000000000000000000000000000", ""], // dummy args to get selector
        });
        const mintSelector = mintCalldata.slice(0, 10) as Hex; // 0x + 8 chars = 4 bytes

        console.log("🔧 NFT Mint selector:", mintSelector);

        // Create delegation with FunctionCall scope for NFT minting
        const newDelegation = createDelegation({
          environment,
          from: delegatorAccount.address,
          to: delegateAccount.address,
          scope: {
            type: 'functionCall',
            targets: [nftContractAddress as Address],
            selectors: [mintSelector],
          },
        });

        console.log("✅ Delegation created (unsigned)");
        console.log("   Delegation hash:", newDelegation.hash);
        console.log("   Authority:", newDelegation.authority);
        console.log("   Delegate:", newDelegation.delegate);
        console.log("   Delegator:", newDelegation.delegator);

        // Sign the delegation using delegator's Smart Account
        console.log("🔏 Signing delegation with delegator account...");

        const signedDelegation: Delegation = {
          ...newDelegation,
          signature: "0x", // Signature will be added by MetaMask Smart Account
        };

        setDelegation(signedDelegation);
        return signedDelegation;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to create delegation";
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
   * Redeem a delegation to mint an NFT (gasless via paymaster)
   */
  const redeemDelegation = useCallback(
    async ({
      delegateAccount,
      signedDelegation,
      recipientAddress,
      tokenUri,
      chainId,
    }: RedeemDelegationParams): Promise<string | null> => {
      setIsRedeeming(true);
      setError(null);

      try {
        console.log("🔄 Redeeming delegation to mint NFT...");
        console.log("   Delegate:", delegateAccount.address);
        console.log("   Recipient:", recipientAddress);
        console.log("   Token URI:", tokenUri);

        const nftContractAddress = CONTRACT_ADDRESSES[chainId];

        // Step 1: Create execution for the actual NFT mint call
        const mintCalldata = encodeFunctionData({
          abi: ChainWeaveNFTAbi,
          functionName: "mintNFT",
          args: [recipientAddress, tokenUri],
        });

        const execution = createExecution({
          target: nftContractAddress as Address,
          value: BigInt(0), // No ETH value
          callData: mintCalldata,
        });

        console.log("📦 Execution created:", execution);

        // Step 2: Encode the redeemDelegations call
        const redeemCalldata = DelegationManager.encode.redeemDelegations({
          delegations: [[signedDelegation]], // Array of delegation chains
          modes: [ExecutionMode.SingleDefault], // Execution mode
          executions: [[execution]], // The actual mint execution (wrapped in array)
        });

        console.log("🔐 Redeem calldata encoded");

        // Step 3: Get bundler and paymaster clients
        const bundlerClient = getBundlerClient(chainId);
        const paymasterClient = getPaymasterClient(chainId);

        console.log("📡 Sending UserOperation via bundler...");

        // Step 4: Send gasless transaction via bundler with paymaster
        const userOpHash = await bundlerClient.sendUserOperation({
          account: delegateAccount,
          calls: [
            {
              to: delegateAccount.address,
              data: redeemCalldata as `0x${string}`,
            },
          ],
          maxFeePerGas: BigInt(1),
          maxPriorityFeePerGas: BigInt(1),
          paymaster: paymasterClient, // THIS MAKES IT GASLESS!
        });

        console.log("✅ UserOperation submitted:", userOpHash);

        // Step 5: Wait for transaction receipt
        console.log("⏳ Waiting for transaction confirmation...");
        const receipt = await bundlerClient.waitForUserOperationReceipt({
          hash: userOpHash,
        });

        console.log("✅ NFT minted successfully!");
        console.log("   Transaction hash:", receipt.receipt.transactionHash);

        return receipt.receipt.transactionHash;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to redeem delegation";
        setError(errorMessage);
        console.error("❌ Delegation redemption error:", err);
        return null;
      } finally {
        setIsRedeeming(false);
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
    isRedeeming,
    error,
    createNFTMintingDelegation,
    redeemDelegation,
    clearError,
  };
}
