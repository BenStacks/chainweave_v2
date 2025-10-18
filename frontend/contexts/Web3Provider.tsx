'use client';

import { ReactNode, useCallback, useEffect, useState, useMemo } from 'react';
import { ethers } from 'ethers';
import Web3Context from './Web3Context';
import type { EIP6963ProviderDetail, WalletState, SupportedChain } from '@/types/web3';
import { SUPPORTED_CHAINS, SUPPORTED_CHAIN_IDS, CONTRACT_ADDRESSES } from '@/constants/web3';
import { CHAINWEAVE_ABI } from '@/contracts/abis/ChainWeave';
import { apiService } from '@/services/api';

interface Web3ProviderProps {
  children: ReactNode;
}

export function Web3Provider({ children }: Web3ProviderProps) {
  // State
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    chainId: null,
    isConnected: false,
    provider: null,
    signer: null,
  });
  
  const [providers, setProviders] = useState<EIP6963ProviderDetail[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Derived state with memoization
  const currentChain = useMemo(() => 
    SUPPORTED_CHAINS.find(chain => chain.chainId === wallet.chainId) || null
  , [wallet.chainId]);
  
  const supportedChain = currentChain;
  const isSupportedChain = useMemo(() => 
    wallet.chainId ? SUPPORTED_CHAIN_IDS.includes(wallet.chainId) : false
  , [wallet.chainId]);

  // Discover EIP-6963 wallet providers
  useEffect(() => {
    console.log('🔍 Starting EIP-6963 wallet discovery...');
    
    const handleProviderAnnouncement = (event: CustomEvent) => {
      const providerDetail = event.detail as EIP6963ProviderDetail;
      console.log('📢 Wallet provider announced:', providerDetail.info.name, providerDetail.info);
      
      setProviders(prev => {
        const exists = prev.find(p => p.info.uuid === providerDetail.info.uuid);
        if (!exists) {
          console.log('➕ Adding new provider:', providerDetail.info.name);
          return [...prev, providerDetail];
        }
        console.log('⚠️ Provider already exists:', providerDetail.info.name);
        return prev;
      });
    };

    window.addEventListener('eip6963:announceProvider', handleProviderAnnouncement as EventListener);
    window.dispatchEvent(new Event('eip6963:requestProvider'));
    
    // Fallback for legacy wallet detection
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      console.log('🦊 Legacy wallet detected, checking for provider...');
      const legacyProvider = (window as any).ethereum;
      
      // Create a fallback provider detail for MetaMask or other legacy wallets
      const fallbackProvider: EIP6963ProviderDetail = {
        info: {
          uuid: 'legacy-wallet',
          name: legacyProvider.isMetaMask ? 'MetaMask (Legacy)' : 'Wallet (Legacy)',
          icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAiIGhlaWdodD0iMzAiIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAzMCAzMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIxNSIgY3k9IjE1IiByPSIxNSIgZmlsbD0iIzMzNzNkYyIvPjx0ZXh0IHg9IjE1IiB5PSIyMCIgZmlsbD0iI2ZmZiIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTJweCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+VzwvdGV4dD48L3N2Zz4=',
          rdns: legacyProvider.isMetaMask ? 'io.metamask' : 'unknown.wallet'
        },
        provider: legacyProvider
      };
      
      const timer = setTimeout(() => {
        console.log('⏰ Adding fallback provider after delay');
        setProviders(prev => {
          const exists = prev.find(p => p.info.uuid === fallbackProvider.info.uuid);
          if (!exists) {
            return [...prev, fallbackProvider];
          }
          return prev;
        });
      }, 1000);
      
      return () => {
        clearTimeout(timer);
        window.removeEventListener('eip6963:announceProvider', handleProviderAnnouncement as EventListener);
      };
    } else {
      console.log('❌ No ethereum provider found in window');
    }

    return () => {
      window.removeEventListener('eip6963:announceProvider', handleProviderAnnouncement as EventListener);
    };
  }, []); // Empty dependency array - only run once on mount

  // Setup wallet event listeners
  const setupEventListeners = useCallback((provider: any) => {
    if (!provider) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        setWallet(prev => ({ ...prev, address: accounts[0] }));
      }
    };

    const handleChainChanged = (chainId: string) => {
      const decimalChainId = parseInt(chainId, 16);
      setWallet(prev => ({ ...prev, chainId: decimalChainId }));
    };

    const handleDisconnect = () => {
      disconnectWallet();
    };

    provider.on('accountsChanged', handleAccountsChanged);
    provider.on('chainChanged', handleChainChanged);
    provider.on('disconnect', handleDisconnect);

    return () => {
      provider.removeListener('accountsChanged', handleAccountsChanged);
      provider.removeListener('chainChanged', handleChainChanged);
      provider.removeListener('disconnect', handleDisconnect);
    };
  }, []);

  // Connect wallet
  const connectWallet = useCallback(async (providerDetail?: EIP6963ProviderDetail) => {
    console.log('🔗 Connect wallet called with:', providerDetail?.info.name || 'auto-detect');
    
    if (isConnecting) {
      console.log('⚠️ Already connecting, skipping...');
      return;
    }
    
    setIsConnecting(true);
    setError(null);

    try {
      let selectedProvider: any;
      
      if (providerDetail) {
        console.log('✅ Using provided provider:', providerDetail.info.name);
        selectedProvider = providerDetail.provider;
      } else if (providers.length > 0) {
        console.log('✅ Using first available provider:', providers[0].info.name);
        selectedProvider = providers[0].provider;
      } else if (typeof window !== 'undefined' && (window as any).ethereum) {
        console.log('🦊 Using legacy window.ethereum');
        selectedProvider = (window as any).ethereum;
      } else {
        throw new Error('No wallet provider found');
      }

      console.log('📞 Requesting account access...');
      
      // Request account access
      const accounts = await selectedProvider.request({
        method: 'eth_requestAccounts',
      });

      console.log('👤 Accounts received:', accounts);

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found');
      }

      // Get chain ID
      const chainId = await selectedProvider.request({
        method: 'eth_chainId',
      });

      console.log('⛓️ Chain ID:', chainId, 'Decimal:', parseInt(chainId, 16));

      // Create ethers provider and signer
      const ethersProvider = new ethers.BrowserProvider(selectedProvider);
      const signer = await ethersProvider.getSigner();

      console.log('✅ Ethers provider and signer created');

      // Authenticate with backend
      try {
        console.log('🔐 Authenticating with backend...');
        const authMessage = `ChainWeave AI Authentication\n\nSign this message to authenticate with ChainWeave AI.\n\nAddress: ${accounts[0]}\nTimestamp: ${Date.now()}`;
        
        const signature = await signer.signMessage(authMessage);
        console.log('📝 Message signed, authenticating...');
        
        const authResult = await apiService.authenticateWallet({
          address: accounts[0],
          message: authMessage,
          signature: signature,
        });

        if (authResult.success && authResult.data?.token) {
          apiService.setAuthToken(authResult.data.token);
          console.log('✅ Backend authentication successful');
        } else {
          console.warn('⚠️ Backend authentication failed, but continuing with wallet connection');
        }
      } catch (authError) {
        console.warn('⚠️ Backend authentication error (continuing anyway):', authError);
      }

      setWallet({
        address: accounts[0],
        chainId: parseInt(chainId, 16),
        isConnected: true,
        provider: selectedProvider,
        signer,
      });

      // Setup event listeners
      setupEventListeners(selectedProvider);

      // Store connection preference
      localStorage.setItem('chainweave_wallet_connected', 'true');
      
      console.log('🎉 Wallet connected successfully!', {
        address: accounts[0],
        chainId: parseInt(chainId, 16),
      });
      
    } catch (err: any) {
      console.error('❌ Wallet connection failed:', err);
      setError(err.message || 'Failed to connect wallet');
      disconnectWallet();
    } finally {
      setIsConnecting(false);
    }
  }, [isConnecting, providers, setupEventListeners]);

  // Disconnect wallet
  const disconnectWallet = useCallback(() => {
    setWallet({
      address: null,
      chainId: null,
      isConnected: false,
      provider: null,
      signer: null,
    });
    setError(null);
    localStorage.removeItem('chainweave_wallet_connected');
    
    // Clear backend authentication
    apiService.clearAuthToken();
    console.log('🔓 Wallet disconnected and backend auth cleared');
  }, []);

  // Switch chain
  const switchChain = useCallback(async (chainId: number) => {
    if (!wallet.provider) {
      throw new Error('No wallet connected');
    }

    const chain = SUPPORTED_CHAINS.find(c => c.chainId === chainId);
    if (!chain) {
      throw new Error('Unsupported chain');
    }

    try {
      await wallet.provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }],
      });
    } catch (switchError: any) {
      // Chain not added to wallet
      if (switchError.code === 4902) {
        try {
          await wallet.provider.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: `0x${chainId.toString(16)}`,
              chainName: chain.name,
              rpcUrls: [chain.rpcUrl],
              blockExplorerUrls: [chain.explorerUrl.replace('/tx/', '')],
            }],
          });
        } catch (addError) {
          throw new Error('Failed to add chain to wallet');
        }
      } else {
        throw switchError;
      }
    }
  }, [wallet.provider]);

  // Get contract instance
  const getContract = useCallback(() => {
    if (!wallet.signer || !CONTRACT_ADDRESSES.CHAINWEAVE) {
      throw new Error('Wallet not connected or contract address not configured');
    }

    return new ethers.Contract(
      CONTRACT_ADDRESSES.CHAINWEAVE,
      CHAINWEAVE_ABI,
      wallet.signer
    );
  }, [wallet.signer]);

  // Request NFT (main contract interaction)
  const requestNFT = useCallback(async (prompt: string, targetChain: number): Promise<string> => {
    if (!wallet.signer || !wallet.address) {
      throw new Error('Wallet not connected');
    }

    const contract = getContract();
    
    try {
      // Encode recipient address as bytes
      const recipientBytes = ethers.AbiCoder.defaultAbiCoder().encode(['address'], [wallet.address]);
      
      // Get current fee
      const fee = await contract.getRequestFee();
      
      // Estimate gas
      const gasEstimate = await contract.requestNFTMint.estimateGas(prompt, targetChain, recipientBytes, { value: fee });
      const gasLimit = Math.ceil(Number(gasEstimate) * 1.2); // Add 20% buffer

      // Send transaction
      const tx = await contract.requestNFTMint(prompt, targetChain, recipientBytes, {
        value: fee,
        gasLimit,
      });

      return tx.hash;
    } catch (err: any) {
      console.error('NFT request failed:', err);
      throw new Error(err.reason || err.message || 'Transaction failed');
    }
  }, [wallet.signer, wallet.address, getContract]);

  // Auto-reconnect on page load
  useEffect(() => {
    const autoReconnect = async () => {
      const wasConnected = localStorage.getItem('chainweave_wallet_connected');
      if (wasConnected && providers.length > 0 && !wallet.isConnected && !isConnecting) {
        console.log('🔄 Auto-reconnecting wallet...');
        setIsReconnecting(true);
        try {
          await connectWallet();
        } catch (err) {
          console.warn('Auto-reconnect failed:', err);
          // Clear stored connection if auto-reconnect fails
          localStorage.removeItem('chainweave_wallet_connected');
        } finally {
          setIsReconnecting(false);
        }
      }
    };

    // Only try to reconnect once when providers are available
    if (providers.length > 0 && !wallet.isConnected && !isConnecting) {
      autoReconnect();
    }
  }, [providers.length]); // Only depend on providers length, not the array itself

  const contextValue = useMemo(() => ({
    wallet,
    providers,
    currentChain,
    supportedChain,
    isSupportedChain,
    isConnecting,
    isReconnecting,
    error,
    connectWallet,
    disconnectWallet,
    switchChain,
    requestNFT,
    getContract,
  }), [
    wallet,
    providers,
    currentChain,
    supportedChain,
    isSupportedChain,
    isConnecting,
    isReconnecting,
    error,
    connectWallet,
    disconnectWallet,
    switchChain,
    requestNFT,
    getContract,
  ]);

  return (
    <Web3Context.Provider value={contextValue}>
      {children}
    </Web3Context.Provider>
  );
}
