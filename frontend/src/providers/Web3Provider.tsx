"use client";

import React, { ReactNode, useEffect, useState } from "react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApolloProvider } from "@apollo/client";
import { wagmiConfig } from "@/config/wagmi";
import { apolloClient } from "@/config/apollo";
import { initWeb3Auth } from "@/config/web3auth";

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

interface Web3ProviderProps {
  children: ReactNode;
}

/**
 * Main Web3 Provider
 *
 * Wraps the application with:
 * - Wagmi (wallet connection)
 * - React Query (data fetching)
 * - Apollo (Envio GraphQL)
 * - Web3Auth initialization
 */
export function Web3Provider({ children }: Web3ProviderProps) {
  const [isWeb3AuthReady, setIsWeb3AuthReady] = useState(false);

  useEffect(() => {
    // Initialize Web3Auth when component mounts
    initWeb3Auth()
      .then(() => {
        setIsWeb3AuthReady(true);
      })
      .catch((error) => {
        console.error("Failed to initialize Web3Auth:", error);
        // Still set as ready to allow traditional wallet connection
        setIsWeb3AuthReady(true);
      });
  }, []);

  if (!isWeb3AuthReady) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Initializing ChainWeave AI...</p>
        </div>
      </div>
    );
  }

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <ApolloProvider client={apolloClient}>{children}</ApolloProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
