import { gql } from "@apollo/client";

/**
 * GraphQL queries for ChainWeave AI NFT data
 * Querying data indexed by Envio HyperIndexer across multiple chains
 */

/**
 * Get all NFTs for a specific owner (cross-chain)
 */
export const GET_USER_NFTS = gql`
  query GetUserNFTs($owner: String!, $limit: Int, $offset: Int) {
    nfts(
      where: { owner: { _eq: $owner }, burned: { _eq: false } }
      limit: $limit
      offset: $offset
      order_by: { mintedAt: desc }
    ) {
      id
      tokenId
      owner
      uri
      chainId
      contractAddress
      mintedAt
      updatedAt
      burned
    }
  }
`;

/**
 * Get a specific NFT by ID and chain
 */
export const GET_NFT_BY_ID = gql`
  query GetNFTById($tokenId: String!, $chainId: Int!) {
    nfts(
      where: { tokenId: { _eq: $tokenId }, chainId: { _eq: $chainId } }
      limit: 1
    ) {
      id
      tokenId
      owner
      uri
      chainId
      contractAddress
      mintedAt
      updatedAt
      burned
    }
  }
`;

/**
 * Get all NFTs across all chains (for gallery)
 */
export const GET_ALL_NFTS = gql`
  query GetAllNFTs($limit: Int, $offset: Int, $orderBy: [nfts_order_by!]) {
    nfts(
      where: { burned: { _eq: false } }
      limit: $limit
      offset: $offset
      order_by: $orderBy
    ) {
      id
      tokenId
      owner
      uri
      chainId
      contractAddress
      mintedAt
      updatedAt
    }
  }
`;

/**
 * Get NFTs by chain ID
 */
export const GET_NFTS_BY_CHAIN = gql`
  query GetNFTsByChain($chainId: Int!, $limit: Int, $offset: Int) {
    nfts(
      where: { chainId: { _eq: $chainId }, burned: { _eq: false } }
      limit: $limit
      offset: $offset
      order_by: { mintedAt: desc }
    ) {
      id
      tokenId
      owner
      uri
      chainId
      contractAddress
      mintedAt
      updatedAt
    }
  }
`;

/**
 * Get user statistics
 */
export const GET_USER_STATS = gql`
  query GetUserStats($address: String!) {
    users(where: { address: { _eq: $address } }) {
      id
      address
      totalMinted
      totalBurned
    }
  }
`;

/**
 * Get platform-wide statistics
 */
export const GET_PLATFORM_STATS = gql`
  query GetPlatformStats {
    platformStats {
      id
      totalMinted
      totalBurned
      totalUsers
      lastUpdated
    }
  }
`;

/**
 * Get recent mints (activity feed)
 */
export const GET_RECENT_MINTS = gql`
  query GetRecentMints($limit: Int) {
    nfts(limit: $limit, order_by: { mintedAt: desc }) {
      id
      tokenId
      owner
      uri
      chainId
      contractAddress
      mintedAt
    }
  }
`;

/**
 * Search NFTs by owner address
 */
export const SEARCH_NFTS_BY_OWNER = gql`
  query SearchNFTsByOwner($ownerAddress: String!) {
    nfts(
      where: { owner: { _ilike: $ownerAddress }, burned: { _eq: false } }
      order_by: { mintedAt: desc }
    ) {
      id
      tokenId
      owner
      uri
      chainId
      contractAddress
      mintedAt
    }
  }
`;

/**
 * Get total supply per chain
 */
export const GET_SUPPLY_BY_CHAIN = gql`
  query GetSupplyByChain {
    nfts_aggregate(where: { burned: { _eq: false } }) {
      aggregate {
        count
      }
      nodes {
        chainId
      }
    }
  }
`;

/**
 * Get NFT mint events (for analytics)
 */
export const GET_MINT_EVENTS = gql`
  query GetMintEvents($limit: Int, $offset: Int) {
    mintEvents: nfts(
      limit: $limit
      offset: $offset
      order_by: { mintedAt: desc }
    ) {
      tokenId
      owner
      chainId
      mintedAt
      contractAddress
    }
  }
`;

/**
 * Subscription: Watch for new mints in real-time
 */
export const SUBSCRIBE_NEW_MINTS = gql`
  subscription SubscribeNewMints {
    nfts(order_by: { mintedAt: desc }, limit: 10) {
      id
      tokenId
      owner
      uri
      chainId
      contractAddress
      mintedAt
    }
  }
`;

/**
 * Subscription: Watch user's NFTs in real-time
 */
export const SUBSCRIBE_USER_NFTS = gql`
  subscription SubscribeUserNFTs($owner: String!) {
    nfts(
      where: { owner: { _eq: $owner }, burned: { _eq: false } }
      order_by: { mintedAt: desc }
    ) {
      id
      tokenId
      owner
      uri
      chainId
      contractAddress
      mintedAt
      updatedAt
    }
  }
`;
