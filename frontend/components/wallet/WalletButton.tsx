'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, ChevronDown, LogOut, User, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { useWeb3 } from '@/contexts/Web3Context';
import { SUPPORTED_CHAINS } from '@/constants/web3';

interface WalletButtonProps {
  variant?: 'header' | 'dashboard';
  className?: string;
}

export function WalletButton({ variant = 'header', className }: WalletButtonProps) {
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
  } = useWeb3();

  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);

  const handleConnect = async (providerDetail: any) => {
    setSelectedProvider(providerDetail.info.uuid);
    try {
      await connectWallet(providerDetail);
    } catch (err) {
      console.error('Connection failed:', err);
    } finally {
      setSelectedProvider(null);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const handleSwitchToZetaChain = async () => {
    try {
      await switchChain(7001); // ZetaChain Athens testnet
    } catch (err) {
      console.error('Chain switch failed:', err);
    }
  };

  // Connected state - Profile dropdown
  if (wallet.isConnected && wallet.address) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant={variant === 'header' ? 'outline' : 'ghost'} 
            className={`flex items-center space-x-2 ${className}`}
          >
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="hidden sm:inline font-mono text-sm">
                {formatAddress(wallet.address)}
              </span>
              <Wallet className="w-4 h-4 sm:hidden" />
            </div>
            <ChevronDown className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>Wallet Info</DropdownMenuLabel>
          <DropdownMenuItem className="flex flex-col items-start space-y-1">
            <div className="flex items-center space-x-2">
              <Wallet className="w-4 h-4" />
              <span className="font-medium">Address</span>
            </div>
            <span className="font-mono text-sm text-muted-foreground">
              {wallet.address}
            </span>
          </DropdownMenuItem>
          
          {currentChain && (
            <DropdownMenuItem className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: currentChain.colorHex }}
                />
                <span>{currentChain.name}</span>
              </div>
              {isSupportedChain ? (
                <Badge variant="secondary" className="text-xs">Supported</Badge>
              ) : (
                <Badge variant="destructive" className="text-xs">Unsupported</Badge>
              )}
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />
          
          {!isSupportedChain && (
            <DropdownMenuItem onClick={handleSwitchToZetaChain}>
              <Settings className="w-4 h-4 mr-2" />
              Switch to ZetaChain
            </DropdownMenuItem>
          )}
          
          <DropdownMenuItem onClick={disconnectWallet} className="text-destructive">
            <LogOut className="w-4 h-4 mr-2" />
            Disconnect Wallet
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Disconnected state - Connect options
  if (providers.length > 0) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            className={`flex items-center space-x-2 ${className}`}
            disabled={isConnecting}
          >
            <Wallet className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isConnecting ? 'Connecting...' : 'Connect Wallet'}
            </span>
            <ChevronDown className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Choose Wallet</DropdownMenuLabel>
          {providers.map((provider) => (
            <DropdownMenuItem
              key={provider.info.uuid}
              onClick={() => handleConnect(provider)}
              disabled={isConnecting}
              className="flex items-center space-x-3 p-3"
            >
              <img 
                src={provider.info.icon} 
                alt={provider.info.name} 
                className="w-6 h-6" 
              />
              <span>{provider.info.name}</span>
              {isConnecting && selectedProvider === provider.info.uuid && (
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin ml-auto" />
              )}
            </DropdownMenuItem>
          ))}
          
          {error && (
            <>
              <DropdownMenuSeparator />
              <div className="p-3 text-sm text-destructive">
                {error}
              </div>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // No providers detected
  return (
    <Button 
      variant="outline" 
      className={`flex items-center space-x-2 ${className}`}
      disabled
    >
      <Wallet className="w-4 h-4" />
      <span className="hidden sm:inline">No Wallet</span>
    </Button>
  );
}
