'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2, Wallet, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePrivyWallet } from '@/src/hooks/usePrivyWallet';
import { WalletButton } from '@/components/wallet/WalletButton';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireWallet?: boolean;
  requireSupportedChain?: boolean;
  redirectTo?: string;
}

export function ProtectedRoute({ 
  children, 
  requireWallet = true, 
  requireSupportedChain = false,
  redirectTo = '/'
}: ProtectedRouteProps) {
  const { wallet, isSupportedChain, ready } = usePrivyWallet();
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Give a moment for the wallet context to initialize
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500); // Reduced from 1000ms

    return () => clearTimeout(timer);
  }, []); // Empty dependency array

  // Show loading state while checking wallet connection
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Checking wallet connection...</p>
        </motion.div>
      </div>
    );
  }

  // Check if wallet is required and not connected
  if (requireWallet && !wallet.isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Wallet className="w-6 h-6" />
                Wallet Required
              </CardTitle>
              <CardDescription>
                You need to connect your wallet to access the dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center space-y-3">
                <p className="text-sm text-muted-foreground">
                  Connect with email, social login, or your wallet
                </p>
                <WalletButton variant="dashboard" className="w-full" />
              </div>

              <div className="text-center">
                <Button
                  variant="outline"
                  onClick={() => router.push(redirectTo)}
                  className="w-full"
                >
                  Back to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Check if supported chain is required and current chain is not supported
  if (requireSupportedChain && wallet.isConnected && !isSupportedChain) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card className="border-orange-500/20 bg-orange-500/5">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2 text-orange-600">
                <AlertCircle className="w-6 h-6" />
                Unsupported Network
              </CardTitle>
              <CardDescription>
                Please switch to a supported network to continue
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  Current network is not supported for this feature
                </p>
                <Button className="w-full">
                  Switch to Supported Network
                </Button>
              </div>
              
              <div className="text-center">
                <Button 
                  variant="outline" 
                  onClick={() => router.push(redirectTo)}
                  className="w-full"
                >
                  Back to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // All checks passed, render children
  return <>{children}</>;
}
