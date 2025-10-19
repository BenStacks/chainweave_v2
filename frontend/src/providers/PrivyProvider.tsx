"use client";

import React from "react";
import { PrivyProvider as PrivyAuthProvider } from "@privy-io/react-auth";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createConfig, http, WagmiProvider } from "wagmi";
import { sepolia } from "viem/chains";
import { monadTestnet } from "@/src/config/wagmi";

interface Web3ProviderProps {
  children: React.ReactNode;
}

// Wagmi config for Privy
export const config = createConfig({
  chains: [sepolia, monadTestnet],
  transports: {
    [sepolia.id]: http(process.env.NEXT_PUBLIC_ETHEREUM_SEPOLIA_RPC || "https://sepolia.drpc.org"),
    [monadTestnet.id]: http(process.env.NEXT_PUBLIC_MONAD_TESTNET_RPC || "https://testnet-rpc.monad.xyz"),
  },
  connectors: [],
  ssr: true,
});

// React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});

export const PrivyProvider: React.FC<Web3ProviderProps> = ({ children }) => {
  const privyAppId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;

  if (!privyAppId) {
    console.warn("⚠️  NEXT_PUBLIC_PRIVY_APP_ID is not set. Authentication will fail.");
  }

  return (
    <PrivyAuthProvider
      appId={privyAppId ?? ""}
      config={{
        loginMethods: ["email", "google", "wallet"],
        appearance: {
          theme: "dark",
          accentColor: "#7C3AED",
          logo: "/logo.png",
        },
        embeddedWallets: {
          createOnLogin: "users-without-wallets" as any,
        },
        supportedChains: [sepolia, monadTestnet],
        defaultChain: sepolia,
      }}
    >
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </WagmiProvider>
    </PrivyAuthProvider>
  );
};
