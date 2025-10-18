'use client';

import { createContext, useContext } from 'react';
import type { EIP6963ProviderDetail, WalletState, SupportedChain } from '@/types/web3';

interface Web3ContextType {
  // Wallet State
  wallet: WalletState;
  
  // Available Providers
  providers: EIP6963ProviderDetail[];
  
  // Current Chain
  currentChain: SupportedChain | null;
  supportedChain: SupportedChain | null;
  isSupportedChain: boolean;
  
  // Connection State
  isConnecting: boolean;
  isReconnecting: boolean;
  error: string | null;
  
  // Actions
  connectWallet: (provider?: EIP6963ProviderDetail) => Promise<void>;
  disconnectWallet: () => void;
  switchChain: (chainId: number) => Promise<void>;
  
  // Contract Interactions
  requestNFT: (prompt: string, targetChain: number) => Promise<string>;
  getContract: () => any;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

export default Web3Context;
