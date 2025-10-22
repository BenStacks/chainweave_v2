'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useWeb3 } from '@/src/hooks/usePrivyWallet';
import { SUPPORTED_CHAINS } from '@/constants/web3';

export function WalletConnector() {
  const { 
    wallet, 
    providers, 
    currentChain,
    isSupportedChain,
    isConnecting, 
    error, 
    connectWallet, 
    disconnectWallet,
    switchChain 
  } = usePrivyWallet();

  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);

  // Debug logging (reduced)
  console.log('🔍 WalletConnector:', {
    providersCount: providers.length,
    walletConnected: wallet.isConnected,
    isConnecting
  });

  const handleConnect = async (providerDetail: any) => {
    console.log('🚀 Button clicked! HandleConnect called for:', providerDetail.info.name);
    setSelectedProvider(providerDetail.info.uuid);
    try {
      console.log('📞 Calling connectWallet...');
      await connectWallet(providerDetail);
      console.log('✅ ConnectWallet completed');
    } catch (err) {
      console.error('❌ Connection failed:', err);
    } finally {
      setSelectedProvider(null);
    }
  };

  const handleSwitchToZetaChain = async () => {
    try {
      await switchChain(7001); // ZetaChain Athens testnet
    } catch (err) {
      console.error('Chain switch failed:', err);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Connected state
  if (wallet.isConnected && wallet.address) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
              Wallet Connected
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-mono text-sm">{formatAddress(wallet.address)}</p>
              </div>
              <Button variant="outline" size="sm" onClick={disconnectWallet}>
                Disconnect
              </Button>
            </div>

            {currentChain && (
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Network</p>
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: currentChain.colorHex }}
                    />
                    <p className="text-sm font-medium">{currentChain.name}</p>
                    {isSupportedChain ? (
                      <Badge variant="secondary" className="text-xs">Supported</Badge>
                    ) : (
                      <Badge variant="destructive" className="text-xs">Unsupported</Badge>
                    )}
                  </div>
                </div>
                {!isSupportedChain && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleSwitchToZetaChain}
                  >
                    Switch to ZetaChain
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {!isSupportedChain && (
          <Card className="border-orange-500/20 bg-orange-500/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-500 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-sm font-medium">Unsupported Network</p>
                  <p className="text-xs text-muted-foreground">
                    Please switch to a supported network to use ChainWeave AI features.
                  </p>
                  <Button size="sm" onClick={handleSwitchToZetaChain}>
                    Switch to ZetaChain Athens
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>
    );
  }

  // Connection options
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            Connect Wallet
          </CardTitle>
          <CardDescription>
            Connect your wallet to start creating and minting NFTs across multiple chains
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {providers.length > 0 ? (
            <>
              <div className="space-y-2">
                <p className="text-sm font-medium">Available Wallets</p>
                <div className="grid gap-2">
                  {providers.map((provider) => (
                    <Button
                      key={provider.info.uuid}
                      variant="outline"
                      className="flex items-center justify-between p-4 h-auto"
                      onClick={(e) => {
                        console.log('🖱️ Button click event captured!', provider.info.name);
                        e.preventDefault();
                        handleConnect(provider);
                      }}
                      disabled={isConnecting}
                    >
                      <div className="flex items-center gap-3">
                        <img 
                          src={provider.info.icon} 
                          alt={provider.info.name} 
                          className="w-6 h-6" 
                        />
                        <span>{provider.info.name}</span>
                      </div>
                      {isConnecting && selectedProvider === provider.info.uuid && (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      )}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <Wallet className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm text-muted-foreground mb-2">
                No wallet detected
              </p>
              <p className="text-xs text-muted-foreground">
                Please install MetaMask or another Web3 wallet to continue
              </p>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
              <div>
                <p className="text-sm font-medium text-destructive">Connection Failed</p>
                <p className="text-xs text-destructive/80">{error}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Supported Networks */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle className="text-base">Supported Networks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {SUPPORTED_CHAINS.map((chain) => (
              <div key={chain.chainId} className="flex items-center gap-2 p-2">
                <div 
                  className="w-2 h-2 rounded-full" 
                  style={{ backgroundColor: chain.colorHex }}
                />
                <span className="text-xs">{chain.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
