'use client';

import { Wallet, LogOut, User } from 'lucide-react';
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
import { usePrivyWallet } from '@/src/hooks/usePrivyWallet';

interface WalletButtonProps {
  variant?: 'header' | 'dashboard';
  className?: string;
}

export function WalletButton({ variant = 'header', className }: WalletButtonProps) {
  const {
    wallet,
    isConnecting,
    connectWallet,
    disconnectWallet,
    ready
  } = usePrivyWallet();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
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

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={disconnectWallet} className="text-destructive">
            <LogOut className="w-4 h-4 mr-2" />
            Disconnect Wallet
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Disconnected state - Simple connect button (Privy handles the modal)
  return (
    <Button
      className={`flex items-center space-x-2 ${className}`}
      disabled={!ready || isConnecting}
      onClick={connectWallet}
    >
      <Wallet className="w-4 h-4" />
      <span className="hidden sm:inline">
        {!ready ? 'Loading...' : isConnecting ? 'Connecting...' : 'Connect Wallet'}
      </span>
    </Button>
  );
}
