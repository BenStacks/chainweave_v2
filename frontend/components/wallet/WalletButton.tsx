'use client';

import { useState } from 'react';
import { Wallet, LogOut, User, LayoutDashboard, Copy, Check } from 'lucide-react';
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
import Link from 'next/link';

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

  const [copied, setCopied] = useState(false);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const handleCopyAddress = async (address: string) => {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>

          <DropdownMenuItem asChild>
            <Link href="/dashboard" className="cursor-pointer">
              <LayoutDashboard className="w-4 h-4 mr-2" />
              Dashboard
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuLabel className="text-xs text-muted-foreground">Wallet Address</DropdownMenuLabel>
          <DropdownMenuItem
            className="flex items-center justify-between cursor-pointer"
            onClick={() => handleCopyAddress(wallet.address!)}
          >
            <div className="flex items-center space-x-2">
              <Wallet className="w-4 h-4" />
              <span className="font-mono text-sm">
                {formatAddress(wallet.address)}
              </span>
            </div>
            {copied ? (
              <Check className="w-4 h-4 text-green-500 animate-in zoom-in duration-200" />
            ) : (
              <Copy className="w-4 h-4 text-muted-foreground hover:text-foreground transition-colors" />
            )}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={disconnectWallet} className="text-destructive cursor-pointer">
            <LogOut className="w-4 h-4 mr-2" />
            Disconnect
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
