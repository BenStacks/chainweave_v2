"use client";

import { useEffect, useState } from 'react';
import { usePrivyWallet } from './usePrivyWallet';

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

export function useAuth() {
  const { wallet, authenticated } = usePrivyWallet();
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [metamaskAddress, setMetamaskAddress] = useState<string | null>(null);

  // Get MetaMask address
  useEffect(() => {
    async function getMetaMaskAddress() {
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts && accounts.length > 0) {
            setMetamaskAddress(accounts[0]);
          }
        } catch (error) {
          console.error('Failed to get MetaMask address:', error);
        }
      }
    }

    getMetaMaskAddress();

    // Listen for account changes
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length > 0) {
          setMetamaskAddress(accounts[0]);
        } else {
          setMetamaskAddress(null);
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      };
    }
  }, []);

  useEffect(() => {
    async function authenticate() {
      // Use MetaMask address if available, otherwise fall back to Privy wallet
      const addressToAuth = metamaskAddress || wallet.address;

      if (!authenticated || !addressToAuth) {
        setToken(null);
        localStorage.removeItem('auth_token');
        return;
      }

      // Check if we already have a token for this address
      const tokenKey = `auth_token_${addressToAuth.toLowerCase()}`;
      const existingToken = localStorage.getItem(tokenKey);
      if (existingToken) {
        setToken(existingToken);
        // Also set it as the current auth token
        localStorage.setItem('auth_token', existingToken);
        localStorage.setItem('chainweave_auth_token', existingToken);
        return;
      }

      // Get JWT token from backend using wallet/connect endpoint
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/api/v1/auth/wallet/connect`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            walletAddress: addressToAuth,
          }),
        });

        const data = await response.json();

        if (data.success && data.data?.token) {
          setToken(data.data.token);
          localStorage.setItem(tokenKey, data.data.token);
          localStorage.setItem('auth_token', data.data.token);
          localStorage.setItem('chainweave_auth_token', data.data.token);
        } else {
          console.error('Authentication failed:', data.error);
        }
      } catch (error) {
        console.error('Failed to authenticate:', error);
      } finally {
        setLoading(false);
      }
    }

    authenticate();
  }, [authenticated, wallet.address, metamaskAddress]);

  return {
    token,
    loading,
    isAuthenticated: authenticated && !!token,
  };
}
