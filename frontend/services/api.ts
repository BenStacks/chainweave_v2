import type { CreateNFTRequest, CreateNFTResponse, NFTMetadata } from '@/types/web3';
import { API_CONFIG } from '@/constants/web3';

// Enhanced API types
export interface AIGenerationRequest {
  prompt: string;
  style?: string;
  model?: 'gemini' | 'openai';
  options?: {
    size?: string;
    quality?: string;
    style?: string;
  };
}

export interface AIGenerationResponse {
  success: boolean;
  data?: {
    imageUrl: string;
    prompt: string;
    model: string;
    metadata: {
      generatedAt: string;
      model: string;
      prompt: string;
      style?: string;
    };
  };
  error?: string;
}

export interface NFTMintRequest {
  to: string;
  name: string;
  description: string;
  imageUrl: string;
  metadata: Record<string, any>;
  royalty?: number;
  targetChain?: number;
}

export interface NFTMintResponse {
  success: boolean;
  data?: {
    tokenId: string;
    transactionHash: string;
    contractAddress: string;
    metadataUri: string;
    chainId: number;
  };
  error?: string;
}

export interface WalletAuthRequest {
  address: string;
  message: string;
  signature: string;
}

export interface WalletAuthResponse {
  success: boolean;
  data?: {
    token: string;
    user: {
      id: string;
      address: string;
      nonce: string;
      createdAt: string;
    };
  };
  error?: string;
}

export interface IPFSUploadResponse {
  success: boolean;
  data?: {
    ipfsHash: string;
    pinataUrl: string;
    size: number;
  };
  error?: string;
}

class APIService {
  private baseUrl: string;
  private authToken: string | null = null;

  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.authToken) {
      headers.Authorization = `Bearer ${this.authToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return data;
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Authentication
  setAuthToken(token: string) {
    this.authToken = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('chainweave_auth_token', token);
    }
  }

  clearAuthToken() {
    this.authToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('chainweave_auth_token');
    }
  }

  loadAuthToken() {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('chainweave_auth_token');
      if (token) {
        this.authToken = token;
      }
    }
  }

  // Auth API endpoints
  auth = {
    // Get authentication challenge
    getChallenge: async (walletAddress: string) => {
      return this.request<{ success: boolean; data?: { challenge: string }; error?: string }>('/auth/challenge', {
        method: 'POST',
        body: JSON.stringify({ walletAddress }),
      });
    },

    // Connect wallet
    connectWallet: async (params: {
      walletAddress: string;
      signature?: string;
      challenge?: string;
      username?: string;
      email?: string;
    }) => {
      return this.request<WalletAuthResponse>('/auth/wallet/connect', {
        method: 'POST',
        body: JSON.stringify(params),
      });
    },

    // Get current user profile
    getProfile: async () => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/auth/profile');
    },

    // Refresh token
    refreshToken: async () => {
      return this.request<WalletAuthResponse>('/auth/refresh', {
        method: 'POST',
      });
    },

    // Logout
    logout: async () => {
      return this.request<{ success: boolean; message?: string }>('/auth/logout', {
        method: 'POST',
      });
    },
  };

  // AI API endpoints
  ai = {
    // Generate NFT artwork
    generate: async (params: {
      prompt: string;
      style?: string;
      destinationChainId: number;
      recipient?: string;
    }) => {
      return this.request<AIGenerationResponse>('/ai/generate', {
        method: 'POST',
        body: JSON.stringify(params),
      });
    },

    // Get prompt suggestions
    getSuggestions: async (params: {
      userInput: string;
      style?: string;
    }) => {
      return this.request<{ success: boolean; data?: { suggestions: string[] }; error?: string }>('/ai/suggestions', {
        method: 'POST',
        body: JSON.stringify(params),
      });
    },

    // Analyze user preferences
    getPreferences: async () => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/ai/preferences');
    },

    // AI health check
    healthCheck: async () => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/ai/health');
    },
  };

  // NFT Request API endpoints
  nft = {
    // Create new NFT request
    createRequest: async (params: {
      prompt: string;
      destinationChainId: number;
      recipient?: string;
    }) => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/requests', {
        method: 'POST',
        body: JSON.stringify(params),
      });
    },

    // Get current user's requests
    getUserRequests: async () => {
      return this.request<{ success: boolean; data?: { requests: any[] }; error?: string }>('/requests/me');
    },

    // Get user's NFT collection
    getUserCollection: async () => {
      return this.request<{ success: boolean; data?: { nfts: NFTMetadata[] }; error?: string }>('/requests/collection');
    },

    // Like/unlike NFT
    toggleLike: async (requestId: string) => {
      return this.request<{ success: boolean; data?: { liked: boolean }; error?: string }>(`/requests/${requestId}/like`, {
        method: 'POST',
      });
    },

    // Get request by ID
    getRequestById: async (requestId: string) => {
      return this.request<{ success: boolean; data?: any; error?: string }>(`/requests/id/${requestId}`);
    },

    // Cancel request
    cancelRequest: async (requestId: string) => {
      return this.request<{ success: boolean; data?: any; error?: string }>(`/requests/${requestId}/cancel`, {
        method: 'PATCH',
      });
    },

    // Retry failed request
    retryRequest: async (requestId: string) => {
      return this.request<{ success: boolean; data?: any; error?: string }>(`/requests/${requestId}/retry`, {
        method: 'PATCH',
      });
    },

    // Process pending requests
    processPendingRequests: async () => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/requests/process', {
        method: 'POST',
      });
    },

    // Get requests by wallet address
    getRequestsByWallet: async (walletAddress: string, params?: {
      page?: number;
      limit?: number;
      sort?: string;
      order?: 'asc' | 'desc';
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.sort) queryParams.append('sort', params.sort);
      if (params?.order) queryParams.append('order', params.order);
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: { requests: any[] }; error?: string }>(`/requests/wallet/${walletAddress}${query}`);
    },

    // Search requests
    searchRequests: async (query: string, params?: {
      page?: number;
      limit?: number;
    }) => {
      const queryParams = new URLSearchParams({ query });
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      return this.request<{ success: boolean; data?: { requests: any[] }; error?: string }>(`/requests/search?${queryParams.toString()}`);
    },

    // Get requests by status
    getRequestsByStatus: async (status: string, params?: {
      page?: number;
      limit?: number;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: { requests: any[] }; error?: string }>(`/requests/status/${status}${query}`);
    },

    // Get request statistics
    getStats: async () => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/requests/stats');
    },

    // Process pending requests
    processPendingRequests: async (batchSize?: number) => {
      const query = batchSize ? `?batchSize=${batchSize}` : '';
      return this.request<{ success: boolean; data?: any; error?: string }>(`/requests/process${query}`, {
        method: 'POST',
      });
    },

    // Gallery-specific methods
    getAllNFTs: async (params?: {
      page?: number;
      limit?: number;
      category?: string;
      search?: string;
      sortBy?: string;
      minted?: boolean;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.category) queryParams.append('category', params.category);
      if (params?.search) queryParams.append('search', params.search);
      if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params?.minted !== undefined) queryParams.append('minted', params.minted.toString());
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: { nfts: NFTMetadata[] }; error?: string }>(`/requests${query}`);
    },

    // Increment views
    incrementViews: async (requestId: string) => {
      return this.request<{ success: boolean }>(`/requests/${requestId}/view`, {
        method: 'POST',
      });
    },
  };

  // User API endpoints
  users = {
    // Create or get user
    createOrGetUser: async (walletAddress: string) => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/users/wallet', {
        method: 'POST',
        body: JSON.stringify({ walletAddress }),
      });
    },

    // Get current user profile
    getCurrentUser: async () => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/users/me');
    },

    // Get user statistics
    getUserStats: async () => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/users/me/stats');
    },

    // Get user's NFT history
    getUserNFTHistory: async () => {
      return this.request<{ success: boolean; data?: { nfts: NFTMetadata[] }; error?: string }>('/users/me/nfts');
    },

    // Update user profile
    updateUser: async (params: {
      email?: string;
      username?: string;
      avatar?: string;
      preferences?: {
        publicProfile?: boolean;
        emailNotifications?: boolean;
        theme?: 'light' | 'dark';
      };
    }) => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/users/me', {
        method: 'PATCH',
        body: JSON.stringify(params),
      });
    },

    // Deactivate user account
    deactivateUser: async () => {
      return this.request<{ success: boolean; message?: string }>('/users/me', {
        method: 'DELETE',
      });
    },

    // Get user by ID
    getUserById: async (userId: string) => {
      return this.request<{ success: boolean; data?: any; error?: string }>(`/users/id/${userId}`);
    },

    // Get user by wallet address
    getUserByWallet: async (walletAddress: string) => {
      return this.request<{ success: boolean; data?: any; error?: string }>(`/users/wallet/${walletAddress}`);
    },

    // Get user statistics by wallet
    getUserStatsByWallet: async (walletAddress: string) => {
      return this.request<{ success: boolean; data?: any; error?: string }>(`/users/wallet/${walletAddress}/stats`);
    },

    // Get public NFT history by wallet
    getPublicNFTHistory: async (walletAddress: string) => {
      return this.request<{ success: boolean; data?: { nfts: NFTMetadata[] }; error?: string }>(`/users/wallet/${walletAddress}/nfts`);
    },

    // Search users
    searchUsers: async (query?: string) => {
      const queryParam = query ? `?q=${encodeURIComponent(query)}` : '';
      return this.request<{ success: boolean; data?: { users: any[] }; error?: string }>(`/users/search${queryParam}`);
    },

    // Get all users
    getAllUsers: async () => {
      return this.request<{ success: boolean; data?: { users: any[] }; error?: string }>('/users');
    },
  };

  // Collections API endpoints
  collections = {
    // Create new collection
    createCollection: async (params: {
      name: string;
      description: string;
      chainId: number;
      contractAddress: string;
      royalty?: number;
      metadata?: Record<string, any>;
    }) => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/collections', {
        method: 'POST',
        body: JSON.stringify(params),
      });
    },

    // Get current user's collections
    getUserCollections: async () => {
      return this.request<{ success: boolean; data?: { collections: any[] }; error?: string }>('/collections/me');
    },

    // Get featured collections
    getFeaturedCollections: async (limit?: number) => {
      const query = limit ? `?limit=${limit}` : '';
      return this.request<{ success: boolean; data?: { collections: any[] }; error?: string }>(`/collections/featured${query}`);
    },

    // Get trending collections
    getTrendingCollections: async (params?: {
      period?: 'day' | 'week' | 'month';
      limit?: number;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.period) queryParams.append('period', params.period);
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: { collections: any[] }; error?: string }>(`/collections/trending${query}`);
    },

    // Search collections
    searchCollections: async (query: string, params?: {
      page?: number;
      limit?: number;
    }) => {
      const queryParams = new URLSearchParams({ query });
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      return this.request<{ success: boolean; data?: { collections: any[] }; error?: string }>(`/collections/search?${queryParams.toString()}`);
    },

    // Get collection by ID
    getCollectionById: async (collectionId: string) => {
      return this.request<{ success: boolean; data?: any; error?: string }>(`/collections/id/${collectionId}`);
    },

    // Get collection by contract address
    getCollectionByContract: async (contractAddress: string) => {
      return this.request<{ success: boolean; data?: any; error?: string }>(`/collections/contract/${contractAddress}`);
    },

    // Get collection statistics
    getCollectionStats: async (collectionId: string) => {
      return this.request<{ success: boolean; data?: any; error?: string }>(`/collections/${collectionId}/stats`);
    },

    // Update collection
    updateCollection: async (collectionId: string, params: {
      name?: string;
      description?: string;
      royalty?: number;
      metadata?: Record<string, any>;
    }) => {
      return this.request<{ success: boolean; data?: any; error?: string }>(`/collections/${collectionId}`, {
        method: 'PATCH',
        body: JSON.stringify(params),
      });
    },

    // Deactivate collection
    deactivateCollection: async (collectionId: string) => {
      return this.request<{ success: boolean; message?: string }>(`/collections/${collectionId}`, {
        method: 'DELETE',
      });
    },

    // Get collections by chain
    getCollectionsByChain: async (chainId: number, params?: {
      page?: number;
      limit?: number;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: { collections: any[] }; error?: string }>(`/collections/chain/${chainId}${query}`);
    },

    // Get collections by creator
    getCollectionsByCreator: async (creatorWallet: string, params?: {
      page?: number;
      limit?: number;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: { collections: any[] }; error?: string }>(`/collections/creator/${creatorWallet}${query}`);
    },

    // Get all collections
    getAllCollections: async (params?: {
      page?: number;
      limit?: number;
      sort?: string;
      order?: 'asc' | 'desc';
      public?: boolean;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.sort) queryParams.append('sort', params.sort);
      if (params?.order) queryParams.append('order', params.order);
      if (params?.public !== undefined) queryParams.append('public', params.public.toString());
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: { collections: any[] }; error?: string }>(`/collections${query}`);
    },
  };

  // Analytics API endpoints
  analytics = {
    // Get dashboard data
    getDashboardData: async () => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/analytics/dashboard');
    },

    // Get system health
    getSystemHealth: async () => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/analytics/health');
    },

    // Get platform statistics
    getPlatformStats: async (params?: {
      startDate?: string;
      endDate?: string;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: any; error?: string }>(`/analytics/platform${query}`);
    },

    // Get current user's analytics
    getUserAnalytics: async (params?: {
      startDate?: string;
      endDate?: string;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: any; error?: string }>(`/analytics/me${query}`);
    },

    // Get top users
    getTopUsers: async (params?: {
      metric?: 'requests' | 'completed' | 'spent';
      limit?: number;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.metric) queryParams.append('metric', params.metric);
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: { users: any[] }; error?: string }>(`/analytics/users/top${query}`);
    },

    // Get chain usage statistics
    getChainUsageStats: async () => {
      return this.request<{ success: boolean; data?: any; error?: string }>('/analytics/chains');
    },

    // Generate analytics report
    generateAnalyticsReport: async (params?: {
      startDate?: string;
      endDate?: string;
      reportType?: 'summary' | 'detailed';
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);
      if (params?.reportType) queryParams.append('reportType', params.reportType);
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: any; error?: string }>(`/analytics/report${query}`);
    },

    // Generate daily stats
    generateDailyStats: async (date?: string) => {
      const query = date ? `?date=${date}` : '';
      return this.request<{ success: boolean; data?: any; error?: string }>(`/analytics/generate/daily${query}`, {
        method: 'POST',
      });
    },

    // Get user analytics by wallet
    getUserAnalyticsByWallet: async (walletAddress: string, params?: {
      startDate?: string;
      endDate?: string;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: any; error?: string }>(`/analytics/users/${walletAddress}${query}`);
    },
  };

  // Activity API endpoints
  activity = {
    // Get activity feed for authenticated user
    getUserActivityFeed: async (params?: {
      page?: number;
      limit?: number;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: { activities: any[] }; error?: string }>(`/activity/feed${query}`);
    },

    // Get public activity feed
    getPublicActivityFeed: async (params?: {
      page?: number;
      limit?: number;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
      return this.request<{ success: boolean; data?: { activities: any[] }; error?: string }>(`/activity/public${query}`);
    },

    // Get notifications for authenticated user
    getUserNotifications: async (unreadOnly?: boolean) => {
      const query = unreadOnly ? '?unreadOnly=true' : '';
      return this.request<{ success: boolean; data?: { notifications: any[] }; error?: string }>(`/activity/notifications${query}`);
    },

    // Mark notification as read
    markNotificationRead: async (notificationId: string) => {
      return this.request<{ success: boolean; message?: string }>(`/activity/notifications/${notificationId}/read`, {
        method: 'PATCH',
      });
    },
  };

  // Legacy methods for backward compatibility - keeping existing component interfaces working
  async authenticateWallet(request: WalletAuthRequest): Promise<WalletAuthResponse> {
    return this.auth.connectWallet({
      walletAddress: request.address,
      signature: request.signature,
      challenge: request.message,
    });
  }

  async refreshToken(): Promise<WalletAuthResponse> {
    return this.auth.refreshToken();
  }

  async generateAI(request: AIGenerationRequest): Promise<AIGenerationResponse> {
    return this.ai.generate({
      prompt: request.prompt,
      style: request.style,
      destinationChainId: 11155111, // Default to Ethereum Sepolia
    });
  }

  async getAIModels(): Promise<{
    success: boolean;
    data?: { models: string[] };
    error?: string;
  }> {
    return this.ai.healthCheck();
  }

  // IPFS Operations (placeholder - backend doesn't have IPFS routes yet)
  async uploadToIPFS(file: File): Promise<IPFSUploadResponse> {
    throw new Error('IPFS upload not yet implemented in backend');
  }

  async uploadMetadataToIPFS(metadata: Record<string, any>): Promise<IPFSUploadResponse> {
    throw new Error('IPFS metadata upload not yet implemented in backend');
  }

  async getFromIPFS(hash: string): Promise<{
    success: boolean;
    data?: any;
    error?: string;
  }> {
    throw new Error('IPFS retrieval not yet implemented in backend');
  }

  // NFT Operations (legacy methods pointing to correct backend endpoints)
  async mintNFT(request: NFTMintRequest): Promise<NFTMintResponse> {
    return this.nft.createRequest({
      prompt: request.description,
      destinationChainId: request.targetChain || 11155111, // Default to Ethereum Sepolia
      recipient: request.to,
    });
  }

  async getNFTMetadata(tokenId: string): Promise<{
    success: boolean;
    data?: NFTMetadata;
    error?: string;
  }> {
    return this.nft.getRequestById(tokenId);
  }

  async getUserNFTs(address: string): Promise<{
    success: boolean;
    data?: NFTMetadata[];
    error?: string;
  }> {
    const response = await this.users.getPublicNFTHistory(address);
    return {
      success: response.success,
      data: response.data?.nfts,
      error: response.error,
    };
  }

  async transferNFT(request: {
    tokenId: string;
    from: string;
    to: string;
    targetChain: number;
  }): Promise<{
    success: boolean;
    data?: { transactionHash: string };
    error?: string;
  }> {
    throw new Error('Transfer functionality not yet implemented in backend');
  }

  // Collection Operations (legacy methods)
  async getCollections(): Promise<{
    success: boolean;
    data?: Array<{
      id: string;
      name: string;
      description: string;
      imageUrl: string;
      nftCount: number;
      creator: string;
    }>;
    error?: string;
  }> {
    const response = await this.collections.getAllCollections();
    return {
      success: response.success,
      data: response.data?.collections,
      error: response.error,
    };
  }

  async getCollection(id: string): Promise<{
    success: boolean;
    data?: {
      id: string;
      name: string;
      description: string;
      imageUrl: string;
      nfts: NFTMetadata[];
      creator: string;
    };
    error?: string;
  }> {
    return this.collections.getCollectionById(id);
  }

  // Analytics (legacy methods)
  async getStats(): Promise<{
    success: boolean;
    data?: {
      totalNFTs: number;
      totalUsers: number;
      totalCollections: number;
      totalVolume: string;
      chainStats: Array<{
        chainId: number;
        name: string;
        nftCount: number;
        volume: string;
      }>;
    };
    error?: string;
  }> {
    return this.analytics.getPlatformStats();
  }

  async getUserStats(address: string): Promise<{
    success: boolean;
    data?: {
      nftsCreated: number;
      nftsOwned: number;
      collectionsCreated: number;
      totalVolume: string;
      recentActivity: Array<{
        type: string;
        tokenId?: string;
        transactionHash: string;
        timestamp: string;
      }>;
    };
    error?: string;
  }> {
    return this.analytics.getUserAnalyticsByWallet(address);
  }

  // Health check
  async healthCheck(): Promise<{
    success: boolean;
    message: string;
    database: { connected: boolean };
    services: {
      ai: { status: string };
      ipfs: { status: string };
      blockchain: { status: string };
    };
  }> {
    return this.request('/health');
  }

  // Admin operations (requires auth)
  async getAdminStats(): Promise<any> {
    return this.analytics.getDashboardData();
  }
}

export const apiService = new APIService();

// Auto-load auth token on import
if (typeof window !== 'undefined') {
  apiService.loadAuthToken();
}
