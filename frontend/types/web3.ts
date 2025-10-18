export interface EIP6963ProviderInfo {
  uuid: string;
  name: string;
  icon: string;
  rdns: string;
}

export interface EIP6963ProviderDetail {
  info: EIP6963ProviderInfo;
  provider: any;
}

export interface WalletState {
  address: string | null;
  chainId: number | null;
  isConnected: boolean;
  provider: any | null;
  signer: any | null;
}

export interface SupportedChain {
  chainId: number;
  name: string;
  explorerUrl: string;
  icon: string;
  colorHex: string;
  rpcUrl: string;
}

export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{
    trait_type: string;
    value: string | number;
  }>;
  external_url?: string;
  animation_url?: string;
}

// Backend NFT Request/Response interface
export interface BackendNFTMetadata {
  _id: string;
  title: string;
  description: string;
  prompt: string;
  imageUrl: string;
  metadataUrl?: string;
  creator: string;
  creatorAddress: string;
  tokenId?: string;
  contractAddress?: string;
  chain: string;
  transactionHash?: string;
  minted: boolean;
  views: number;
  likes: string[];
  tags: string[];
  category: string;
  price?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNFTRequest {
  prompt: string;
  targetChain: number;
  style?: string;
  properties?: {
    name?: string;
    description?: string;
    royalty?: number;
  };
}

export interface CreateNFTResponse {
  success: boolean;
  data?: {
    requestId: string;
    imageUrl: string;
    metadata: NFTMetadata;
    estimatedMintTime: number;
  };
  error?: string;
}
