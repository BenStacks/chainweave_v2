"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet";
import { useSmartAccount } from "@/src/hooks/useSmartAccount.v2";
import { useDelegation } from "@/src/hooks/useDelegation.v2";
import { type MetaMaskSmartAccount, Implementation } from "@metamask/delegation-toolkit";
import { type Account } from "viem/accounts";
import { createWalletClient, custom, type WalletClient, type Hash, type Hex } from "viem";
import { sepolia } from "viem/chains";
import { monadTestnet } from "@/src/config/wagmi";

interface SmartAccountContextType {
  // Smart Account
  smartAccount: MetaMaskSmartAccount<Implementation> | null;
  isSmartAccountLoading: boolean;
  isSmartAccountDeployed: boolean;
  smartAccountError: string | null;

  // Delegation
  hasDelegation: boolean;
  isDelegationLoading: boolean;
  delegationError: string | null;

  // Actions
  initializeSmartAccount: () => Promise<void>;
  createMintingDelegation: (chainId: number) => Promise<void>;
  mintNFTWithDelegation: (params: {
    recipientAddress: string;
    tokenUri: string;
    chainId: number;
  }) => Promise<string | null>;
}

const SmartAccountContext = createContext<SmartAccountContextType | undefined>(undefined);

export function SmartAccountProvider({ children }: { children: ReactNode }) {
  const { wallet } = usePrivyWallet();
  const {
    smartAccount,
    isLoading: isSmartAccountLoading,
    isDeployed: isSmartAccountDeployed,
    error: smartAccountError,
    createSmartAccount,
  } = useSmartAccount();

  const {
    delegation,
    isCreating: isDelegationLoading,
    error: delegationError,
    createNFTMintingDelegation,
    redeemDelegation,
  } = useDelegation();

  const [hasDelegation, setHasDelegation] = useState(false);
  const [signerAccount, setSignerAccount] = useState<Account | null>(null);

  // Initialize signer account using MetaMask (window.ethereum)
  useEffect(() => {
    async function initSigner() {
      if (wallet.address && wallet.isConnected) {
        try {
          console.log("🔑 Wallet connected:", wallet.address);

          // Check if MetaMask (or injected provider) is available
          if (typeof window !== 'undefined' && window.ethereum) {
            console.log("✅ MetaMask detected, creating wallet client");

            // Request account access
            await window.ethereum.request({ method: 'eth_requestAccounts' });

            // Create wallet client from injected provider (MetaMask)
            const walletClient = createWalletClient({
              chain: monadTestnet,
              transport: custom(window.ethereum),
            });

            // Get accounts from MetaMask
            const [address] = await walletClient.getAddresses();

            if (address) {
              console.log("✅ MetaMask account:", address);

              // Create proper Account object from wallet client
              // This account will be used as the signer for Smart Account creation
              const account: Account = {
                address: address,
                type: 'json-rpc' as const,

                // Required: Sign messages
                signMessage: async ({ message }) => {
                  return await walletClient.signMessage({
                    account: address,
                    message,
                  });
                },

                // Required: Sign transactions
                signTransaction: async (transaction, args) => {
                  return await walletClient.signTransaction({
                    account: address,
                    ...transaction,
                  } as any);
                },

                // Required: Sign typed data (for EIP-712)
                signTypedData: async (typedData) => {
                  return await walletClient.signTypedData({
                    account: address,
                    ...typedData,
                  } as any);
                },
              };

              console.log("✅ Created signer account from MetaMask:", address);
              setSignerAccount(account);
            } else {
              console.warn("⚠️ No address from MetaMask");
            }
          } else {
            console.warn("⚠️ MetaMask not detected - Smart Accounts require MetaMask for signing");
            console.warn("   Please install MetaMask extension to use Smart Accounts + Delegation");
          }
        } catch (error) {
          console.error("Failed to initialize signer:", error);
        }
      } else {
        setSignerAccount(null);
      }
    }

    initSigner();
  }, [wallet.address, wallet.isConnected]);

  // Track delegation status
  useEffect(() => {
    setHasDelegation(!!delegation);
  }, [delegation]);

  // Initialize Smart Account when wallet connects
  const initializeSmartAccount = async () => {
    if (!signerAccount || smartAccount) {
      console.log("Cannot initialize: signerAccount=", !!signerAccount, "smartAccount=", !!smartAccount);
      return;
    }

    try {
      console.log("🚀 Initializing Smart Account...");

      // Default to Monad Testnet (10143) for hackathon
      const chainId = 10143;

      await createSmartAccount(signerAccount, chainId);

      console.log("✅ Smart Account initialized");
    } catch (error) {
      console.error("Failed to initialize Smart Account:", error);
    }
  };

  // Create a delegation for NFT minting
  const createMintingDelegation = async (chainId: number) => {
    if (!smartAccount) {
      throw new Error("Smart Account not initialized");
    }

    try {
      console.log("📝 Creating minting delegation for chain:", chainId);

      // Create delegate account (could be a session key or server-controlled account)
      // For now, we use the same account as both delegator and delegate
      // In production, you'd create a separate session key
      await createNFTMintingDelegation({
        delegatorAccount: smartAccount,
        delegateAccount: smartAccount, // In production: use a session key here
        chainId,
        maxMints: 10, // Allow up to 10 mints
        validityDays: 7, // Valid for 7 days
      });

      console.log("✅ Minting delegation created");
    } catch (error) {
      console.error("Failed to create delegation:", error);
      throw error;
    }
  };

  // Mint NFT using delegation (gasless!)
  const mintNFTWithDelegation = async ({
    recipientAddress,
    tokenUri,
    chainId,
  }: {
    recipientAddress: string;
    tokenUri: string;
    chainId: number;
  }): Promise<string | null> => {
    if (!smartAccount) {
      throw new Error("Smart Account not initialized");
    }

    if (!delegation) {
      throw new Error("No delegation available. Create delegation first.");
    }

    try {
      console.log("🎨 Minting NFT with delegation (gasless)...");
      console.log("   Recipient:", recipientAddress);
      console.log("   Token URI:", tokenUri);
      console.log("   Chain:", chainId);

      const txHash = await redeemDelegation({
        delegateAccount: smartAccount,
        signedDelegation: delegation,
        recipientAddress: recipientAddress as `0x${string}`,
        tokenUri,
        chainId,
      });

      if (txHash) {
        console.log("✅ NFT minted successfully (gasless)!");
        console.log("   Transaction:", txHash);
      }

      return txHash;
    } catch (error) {
      console.error("Failed to mint with delegation:", error);
      throw error;
    }
  };

  const value: SmartAccountContextType = {
    smartAccount,
    isSmartAccountLoading,
    isSmartAccountDeployed,
    smartAccountError,
    hasDelegation,
    isDelegationLoading,
    delegationError,
    initializeSmartAccount,
    createMintingDelegation,
    mintNFTWithDelegation,
  };

  return (
    <SmartAccountContext.Provider value={value}>
      {children}
    </SmartAccountContext.Provider>
  );
}

export function useSmartAccountContext() {
  const context = useContext(SmartAccountContext);
  if (!context) {
    throw new Error("useSmartAccountContext must be used within SmartAccountProvider");
  }
  return context;
}
