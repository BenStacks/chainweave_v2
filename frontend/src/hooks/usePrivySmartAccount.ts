import { usePrivy } from '@privy-io/react-auth';
import { useEffect, useState } from 'react';

/**
 * Get Privy embedded wallet address
 * EXACT copy from resources/app/src/hooks/useSmartWallet.ts
 */
export const usePrivySmartAccount = () => {
  const { ready, authenticated, user } = usePrivy();
  const [embeddedWallet, setEmbeddedWallet] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (ready && authenticated) {
      // Get embedded wallet created by Privy
      const wallet = user?.linkedAccounts.find(
        (account) => account.type === 'wallet' && (account as any).walletClientType === 'privy'
      );

      const walletAddress = wallet && 'address' in wallet ? (wallet as any).address : undefined;
      if (walletAddress !== embeddedWallet) {
        setEmbeddedWallet(walletAddress);
      }
    }
  }, [ready, authenticated, user]);

  return {
    embeddedWallet: embeddedWallet ? embeddedWallet : null,
    user,
    ready,
    authenticated
  };
};
