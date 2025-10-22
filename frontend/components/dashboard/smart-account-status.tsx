"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, Loader2, Shield, Key, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSmartAccountContext } from "@/src/providers/SmartAccountProvider";
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet";

export function SmartAccountStatus() {
  const { wallet } = usePrivyWallet();
  const {
    smartAccount,
    isSmartAccountLoading,
    isSmartAccountDeployed,
    smartAccountError,
    hasDelegation,
    isDelegationLoading,
    delegationError,
    initializeSmartAccount,
    createMintingDelegation,
  } = useSmartAccountContext();

  const [isInitializing, setIsInitializing] = useState(false);
  const [isCreatingDelegation, setIsCreatingDelegation] = useState(false);

  // Check if MetaMask is available
  const hasMetaMask = typeof window !== 'undefined' && window.ethereum;

  // Don't auto-initialize - let user do it manually
  // This gives them control and shows the delegation flow clearly

  const handleInitialize = async () => {
    setIsInitializing(true);
    try {
      await initializeSmartAccount();
    } catch (error) {
      console.error("Failed to initialize:", error);
    } finally {
      setIsInitializing(false);
    }
  };

  const handleCreateDelegation = async () => {
    setIsCreatingDelegation(true);
    try {
      // Default to Monad Testnet for hackathon
      await createMintingDelegation(10143);
    } catch (error) {
      console.error("Failed to create delegation:", error);
    } finally {
      setIsCreatingDelegation(false);
    }
  };

  if (!wallet.isConnected) {
    return null;
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Shield className="w-5 h-5 text-primary" />
          MetaMask Smart Account
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* MetaMask Check */}
        {!hasMetaMask && (
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-md">
            <p className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">
              ⚠️ MetaMask Required
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Install MetaMask extension to use Smart Accounts + Delegation
            </p>
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-2"
              onClick={() => window.open('https://metamask.io/download/', '_blank')}
            >
              Install MetaMask
            </Button>
          </div>
        )}

        {/* Smart Account Status */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Smart Account</span>
            {isSmartAccountLoading || isInitializing ? (
              <Badge variant="outline" className="gap-1">
                <Loader2 className="w-3 h-3 animate-spin" />
                Initializing
              </Badge>
            ) : smartAccount ? (
              <Badge className="gap-1 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20">
                <CheckCircle className="w-3 h-3" />
                Active
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1">
                <XCircle className="w-3 h-3" />
                Not initialized
              </Badge>
            )}
          </div>

          {smartAccount && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="p-3 bg-muted/50 rounded-md"
            >
              <p className="text-xs text-muted-foreground">Address</p>
              <p className="text-sm font-mono">
                {smartAccount.address.slice(0, 10)}...{smartAccount.address.slice(-8)}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <p className="text-xs text-muted-foreground">Status:</p>
                {isSmartAccountDeployed ? (
                  <Badge variant="outline" className="text-xs">Deployed</Badge>
                ) : (
                  <Badge variant="outline" className="text-xs">Pending deployment</Badge>
                )}
              </div>
            </motion.div>
          )}

          {smartAccountError && (
            <p className="text-xs text-destructive">{smartAccountError}</p>
          )}

          {!smartAccount && !isSmartAccountLoading && !isInitializing && (
            <Button
              onClick={handleInitialize}
              variant="outline"
              size="sm"
              className="w-full mt-2"
            >
              <Shield className="w-4 h-4 mr-2" />
              Initialize Smart Account
            </Button>
          )}
        </div>

        {/* Delegation Status */}
        {smartAccount && (
          <div className="space-y-2 pt-2 border-t">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium flex items-center gap-2">
                <Key className="w-4 h-4" />
                Gasless Minting
              </span>
              {isDelegationLoading || isCreatingDelegation ? (
                <Badge variant="outline" className="gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Creating
                </Badge>
              ) : hasDelegation ? (
                <Badge className="gap-1 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20">
                  <Sparkles className="w-3 h-3" />
                  Enabled
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1">
                  Disabled
                </Badge>
              )}
            </div>

            {hasDelegation && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-md"
              >
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  ✨ Gasless transactions enabled!
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  You can mint NFTs without paying gas fees
                </p>
              </motion.div>
            )}

            {delegationError && (
              <p className="text-xs text-destructive">{delegationError}</p>
            )}

            {!hasDelegation && !isDelegationLoading && !isCreatingDelegation && (
              <Button
                onClick={handleCreateDelegation}
                variant="outline"
                size="sm"
                className="w-full mt-2"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Enable Gasless Minting
              </Button>
            )}
          </div>
        )}

        {/* Info */}
        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground">
            Smart Accounts enable gasless transactions through delegation using MetaMask Delegation Toolkit
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
