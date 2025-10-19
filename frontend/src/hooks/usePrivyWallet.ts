"use client";

import { usePrivy } from '@privy-io/react-auth';
import { usePrivySmartAccount } from './usePrivySmartAccount';

/**
 * Compatibility layer that provides Web3-like interface using Privy
 * This replaces the old useWeb3 hook with Privy authentication
 */
export const usePrivyWallet = () => {
  const { ready, authenticated, login, logout, user } = usePrivy();
  const { embeddedWallet } = usePrivySmartAccount();

  return {
    // Wallet state (compatible with old useWeb3 interface)
    wallet: {
      address: embeddedWallet,
      chainId: null, // Will be set by wagmi/viem
      isConnected: authenticated && !!embeddedWallet,
      provider: null,
      signer: null,
    },

    // Auth state
    ready,
    authenticated,
    user,

    // Actions (compatible with old useWeb3 interface)
    connectWallet: login,
    disconnectWallet: logout,
    isConnecting: !ready,

    // For compatibility with components expecting these
    providers: [],
    currentChain: null,
    supportedChain: null,
    isSupportedChain: true,
    isReconnecting: false,
    error: null,
  };
};
