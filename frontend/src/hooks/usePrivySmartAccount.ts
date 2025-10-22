import { usePrivy, useWallets } from '@privy-io/react-auth';
import { useEffect, useState } from 'react';

/**
 * Get Privy embedded wallet address
 * EXACT copy from resources/app/src/hooks/useSmartWallet.ts
 */
export const usePrivySmartAccount = () => {
  const { ready, authenticated, user, createWallet } = usePrivy();
  const { wallets } = useWallets();
  const [embeddedWallet, setEmbeddedWallet] = useState<string | undefined>(undefined);
  const [creatingWallet, setCreatingWallet] = useState(false);

  useEffect(() => {
    if (ready && authenticated && user) {
      // Check if embedded wallet exists in wallets array
      const privyWallet = wallets.find((w) => w.walletClientType === 'privy');

      if (privyWallet) {
        if (privyWallet.address !== embeddedWallet) {
          setEmbeddedWallet(privyWallet.address);
        }
      } else if (!creatingWallet) {
        // No embedded wallet found, create one
        setCreatingWallet(true);
        createWallet()
          .then(() => {
            setCreatingWallet(false);
          })
          .catch((error) => {
            console.error('Failed to create embedded wallet:', error);
            setCreatingWallet(false);
          });
      }
    } else if (!authenticated) {
      // Clear wallet when user logs out
      if (embeddedWallet) {
        setEmbeddedWallet(undefined);
      }
    }
  }, [ready, authenticated, user, wallets, embeddedWallet, creatingWallet, createWallet]);

  return {
    embeddedWallet: embeddedWallet ? embeddedWallet : null,
    user,
    ready,
    authenticated
  };
};
