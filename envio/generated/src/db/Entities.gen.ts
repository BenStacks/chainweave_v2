/* TypeScript file generated from Entities.res by genType. */

/* eslint-disable */
/* tslint:disable */

export type id = string;

export type whereOperations<entity,fieldType> = { readonly eq: (_1:fieldType) => Promise<entity[]>; readonly gt: (_1:fieldType) => Promise<entity[]> };

export type NFT_t = {
  readonly burned: boolean; 
  readonly chainId: number; 
  readonly contractAddress: string; 
  readonly id: id; 
  readonly mintedAt: bigint; 
  readonly owner: string; 
  readonly tokenId: string; 
  readonly transfers: number; 
  readonly updatedAt: bigint; 
  readonly uri: string
};

export type NFT_indexedFieldOperations = {};

export type PlatformStats_t = {
  readonly chainId: number; 
  readonly id: id; 
  readonly lastUpdated: bigint; 
  readonly totalBurned: number; 
  readonly totalMinted: number; 
  readonly totalTransfers: number; 
  readonly totalUsers: number
};

export type PlatformStats_indexedFieldOperations = {};

export type User_t = {
  readonly address: string; 
  readonly firstActivity: bigint; 
  readonly id: id; 
  readonly lastActivity: bigint; 
  readonly totalBurned: number; 
  readonly totalMinted: number; 
  readonly totalReceived: number; 
  readonly totalSent: number
};

export type User_indexedFieldOperations = {};
