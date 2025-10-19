import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

/**
 * Apollo Client for Envio HyperIndexer
 *
 * @description Queries indexed NFT data from both Ethereum Sepolia and Monad Testnet
 * Envio provides unified GraphQL endpoint for cross-chain data
 */

// Get Envio GraphQL endpoint from environment
const ENVIO_GRAPHQL_ENDPOINT =
  process.env.NEXT_PUBLIC_ENVIO_GRAPHQL_ENDPOINT ||
  "https://indexer.bigdevenergy.link/your-endpoint/v1/graphql";

// Create HTTP link for GraphQL queries
const httpLink = new HttpLink({
  uri: ENVIO_GRAPHQL_ENDPOINT,
  // Add headers if Envio requires authentication
  headers: {
    // "x-hasura-admin-secret": process.env.ENVIO_ADMIN_SECRET,
  },
});

// Initialize Apollo Client
export const apolloClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          // Custom merge policies for paginated queries
          nfts: {
            keyArgs: ["where", "orderBy"],
            merge(existing = [], incoming) {
              return [...existing, ...incoming];
            },
          },
        },
      },
    },
  }),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: "cache-and-network",
      errorPolicy: "ignore",
    },
    query: {
      fetchPolicy: "network-only",
      errorPolicy: "all",
    },
    mutate: {
      errorPolicy: "all",
    },
  },
});

/**
 * GraphQL query types for ChainWeave NFT data
 * These will match the Envio schema configuration
 */

export interface NFTEntity {
  id: string;
  tokenId: string;
  owner: string;
  uri: string;
  chainId: number;
  contractAddress: string;
  mintedAt: number;
  updatedAt: number;
  burned: boolean;
  metadata?: {
    name: string;
    description: string;
    image: string;
    attributes: Array<{
      trait_type: string;
      value: string;
    }>;
  };
}

export interface UserEntity {
  id: string;
  address: string;
  totalMinted: number;
  totalBurned: number;
  nfts: NFTEntity[];
}

export interface PlatformStatsEntity {
  id: string;
  totalMinted: number;
  totalBurned: number;
  totalUsers: number;
  lastUpdated: number;
}
