# ChainWeave AI - Backend Documentation

> **Cross-Chain AI NFT Generation Platform**
> Built with Express.js, TypeScript, MongoDB, and deployed on Google Cloud Run

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Services Architecture](#services-architecture)
- [Database Models](#database-models)
- [Middleware](#middleware)
- [Configuration](#configuration)
- [Error Handling](#error-handling)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## Overview

ChainWeave AI backend is a production-ready Express.js application that powers cross-chain AI-generated NFT creation. It orchestrates AI image generation, IPFS storage, blockchain interactions, and user management across multiple chains including Ethereum Sepolia and Monad Testnet.

### Key Features

- **AI-Powered NFT Generation**: Integrates Google Gemini and OpenAI DALL-E for creative artwork generation
- **Cross-Chain Support**: Handles NFT minting on Ethereum Sepolia (11155111) and Monad Testnet (10143)
- **IPFS Integration**: Automatic metadata and image storage on IPFS via Pinata
- **Blockchain Events**: Monitors smart contract events for NFT minting status
- **RESTful API**: Comprehensive REST API with JWT authentication
- **Production Ready**: Deployed on Google Cloud Run with full observability

### Architecture Diagram

```mermaid
graph TB
    Client[Frontend Client] --> API[Express API Server]
    API --> Auth[JWT Auth Middleware]
    Auth --> Controller[Controllers Layer]
    Controller --> Service[Services Layer]

    Service --> AI[AI Service]
    Service --> IPFS[IPFS Service]
    Service --> Blockchain[Blockchain Service]
    Service --> DB[NFT Request Service]

    AI --> Gemini[Google Gemini API]
    AI --> OpenAI[OpenAI DALL-E]
    IPFS --> Pinata[Pinata IPFS]
    Blockchain --> Ethereum[Ethereum RPC]
    Blockchain --> Monad[Monad RPC]
    DB --> MongoDB[(MongoDB)]

    style API fill:#4A90E2
    style Service fill:#50C878
    style MongoDB fill:#47A248
```

---

## Tech Stack

### Core Technologies

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Node.js** | v18+ | Runtime environment |
| **TypeScript** | v5.x | Type-safe development |
| **Express.js** | v4.x | Web framework |
| **MongoDB** | v6.x | Database |
| **Mongoose** | v8.x | ODM for MongoDB |

### AI & Blockchain

| Service | Purpose |
|---------|---------|
| **Google Gemini Pro** | Prompt enhancement & metadata generation |
| **OpenAI DALL-E 3** | High-quality image generation |
| **Ethers.js v6** | Blockchain interactions |
| **Pinata SDK** | IPFS pinning & storage |

### Infrastructure

- **Deployment**: Google Cloud Run (containerized)
- **CI/CD**: GitHub Actions
- **Logging**: Winston logger
- **Authentication**: JWT tokens
- **Validation**: express-validator & Joi

---

## Project Structure

```
backend/
├── src/
│   ├── config/              # Configuration management
│   │   ├── env.ts          # Environment validation with Joi
│   │   ├── database.ts     # MongoDB connection
│   │   └── web3.ts         # Blockchain config
│   │
│   ├── controllers/         # Request handlers
│   │   ├── NFTRequestController.ts    # NFT request endpoints
│   │   ├── AIController.ts            # AI generation endpoints
│   │   ├── AuthController.ts          # Authentication
│   │   ├── UserController.ts          # User management
│   │   └── AnalyticsController.ts     # Statistics
│   │
│   ├── services/            # Business logic layer
│   │   ├── AIService.ts              # AI generation orchestration
│   │   ├── NFTRequestService.ts      # NFT request management
│   │   ├── BlockchainService.ts      # Smart contract interactions
│   │   ├── IPFSService.ts            # IPFS uploads
│   │   └── UserService.ts            # User operations
│   │
│   ├── models/              # MongoDB schemas
│   │   ├── NFTRequest.ts   # NFT request model
│   │   ├── User.ts         # User model
│   │   ├── Collection.ts   # NFT collections
│   │   └── Analytics.ts    # Platform statistics
│   │
│   ├── middleware/          # Express middleware
│   │   ├── auth.ts         # JWT authentication
│   │   ├── validation.ts   # Request validation
│   │   ├── rateLimiter.ts  # Rate limiting
│   │   └── cors.ts         # CORS configuration
│   │
│   ├── routes/              # API route definitions
│   │   ├── nftRequestRoutes.ts
│   │   ├── aiRoutes.ts
│   │   ├── authRoutes.ts
│   │   ├── userRoutes.ts
│   │   └── index.ts        # Route aggregator
│   │
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts        # Shared types & interfaces
│   │
│   ├── utils/               # Utility functions
│   │   └── logger.ts       # Winston logger configuration
│   │
│   ├── index.ts            # Application entry point
│   └── server.ts           # Express server setup
│
├── Dockerfile              # Container configuration
├── package.json           # Dependencies
└── tsconfig.json          # TypeScript configuration
```

---

## API Endpoints

### Base URL

- **Development**: `http://localhost:5000/api/v1`
- **Production**: `https://chainweave-api.example.com/api/v1`

### Authentication

All authenticated endpoints require JWT token in the Authorization header:

```http
Authorization: Bearer <jwt_token>
```

---

### NFT Request Endpoints

#### 1. Create NFT Request

Generate a new AI NFT artwork.

**Endpoint**: `POST /api/v1/requests`

**Authentication**: Required

**Request Body**:
```json
{
  "prompt": "A majestic phoenix rising from digital flames in cyberpunk style",
  "destinationChainId": 11155111,
  "recipient": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "style": "cyberpunk"
}
```

**Request Schema**:
```typescript
interface NFTRequestBody {
  prompt: string;           // 10-1000 characters
  destinationChainId: number; // 11155111 or 10143
  recipient?: string;       // Optional wallet address
  style?: string;          // Optional style (e.g., "cyberpunk", "surreal")
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "requestId": "a3f5b2c8d4e1f0a9b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4",
    "name": "Phoenix Rising Digital",
    "description": "An AI-generated masterpiece...",
    "status": "pending",
    "chain": "Ethereum Sepolia",
    "dateCreated": "2024-01-15T10:30:00.000Z",
    "imageUrl": null,
    "tokenURI": null,
    "metadata": null
  },
  "message": "NFT request created successfully"
}
```

**Error Responses**:
- `400 Bad Request`: Validation failed or unsupported chain
- `401 Unauthorized`: Missing or invalid token
- `500 Internal Server Error`: Server error

**Example cURL**:
```bash
curl -X POST https://api.chainweave.ai/api/v1/requests \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A mystical forest with glowing magical creatures",
    "destinationChainId": 11155111,
    "style": "fantasy"
  }'
```

---

#### 2. Get User's NFT Collection

Retrieve authenticated user's NFT collection with formatted data.

**Endpoint**: `GET /api/v1/requests/collection`

**Authentication**: Required

**Query Parameters**:
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 50)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "nfts": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "requestId": "a3f5b2c8...",
        "title": "Phoenix Rising Digital",
        "name": "Phoenix Rising Digital",
        "description": "An AI-generated masterpiece featuring...",
        "price": "0 ETH",
        "likes": ["0x742d35cc6634c0532925a3b844bc9e7595f0beb"],
        "views": 42,
        "chain": "Ethereum Sepolia",
        "chainId": 11155111,
        "status": "Owned",
        "minted": true,
        "category": "Art",
        "rarity": "Rare",
        "dateCreated": "2024-01-15T10:30:00.000Z",
        "imageUrl": "https://oaidalleapiprodscus.blob.core.windows.net/...",
        "metadata": {
          "name": "Phoenix Rising Digital",
          "description": "...",
          "image": "ipfs://QmX...",
          "attributes": [
            { "trait_type": "Style", "value": "Cyberpunk" },
            { "trait_type": "AI Engine", "value": "Google Gemini Pro + OpenAI DALL-E" }
          ]
        },
        "tokenId": 123,
        "tokenURI": "ipfs://QmYh...",
        "transactionHash": "0x1234..."
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalItems": 45,
      "hasNext": true,
      "hasPrev": false
    },
    "totalValue": "0 ETH",
    "totalUsdValue": "$0.00"
  },
  "message": "NFT collection retrieved successfully"
}
```

---

#### 3. Get Request by ID

Retrieve details of a specific NFT request.

**Endpoint**: `GET /api/v1/requests/id/:requestId`

**Authentication**: Not required (public)

**Parameters**:
- `requestId`: 64-character hex string

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "requestId": "a3f5b2c8d4e1f0a9b7c6d5e4f3a2b1c0...",
    "userId": "507f191e810c19729de860ea",
    "walletAddress": "0x742d35cc6634c0532925a3b844bc9e7595f0beb",
    "prompt": "A majestic phoenix rising from digital flames",
    "destinationChainId": 11155111,
    "recipient": "0x742d35cc6634c0532925a3b844bc9e7595f0beb",
    "status": "completed",
    "aiGenerationData": {
      "model": "gemini-pro",
      "generatedImageUrl": "https://...",
      "ipfsHash": "QmX...",
      "tokenURI": "ipfs://QmYh...",
      "processingTime": 12500,
      "retryCount": 0
    },
    "blockchainData": {
      "transactionHash": "0x123...",
      "tokenId": 123,
      "gasUsed": 250000,
      "blockNumber": 5000000,
      "confirmations": 12
    },
    "metadata": { /* NFT metadata */ },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:31:00.000Z",
    "completedAt": "2024-01-15T10:31:00.000Z"
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid request ID format
- `404 Not Found`: Request not found

---

#### 4. Get Requests by Wallet Address

Get all NFT requests for a specific wallet (public endpoint).

**Endpoint**: `GET /api/v1/requests/wallet/:walletAddress`

**Authentication**: Not required

**Parameters**:
- `walletAddress`: Ethereum address (0x...)

**Query Parameters**:
- `page`: Page number (default: 1)
- `limit`: Items per page (1-50, default: 20)
- `sort`: Sort field (default: createdAt)
- `order`: 'asc' or 'desc' (default: desc)

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    { /* NFT request object */ }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 89,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

#### 5. Like/Unlike NFT

Toggle like status for an NFT.

**Endpoint**: `POST /api/v1/requests/:requestId/like`

**Authentication**: Required

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "liked": true,
    "totalLikes": 15
  },
  "message": "NFT liked successfully"
}
```

---

#### 6. Search Requests

Search NFT requests by prompt text.

**Endpoint**: `GET /api/v1/requests/search`

**Authentication**: Not required

**Query Parameters**:
- `query`: Search text (3-100 characters, required)
- `page`: Page number (default: 1)
- `limit`: Items per page (1-50, default: 20)

**Example**:
```
GET /api/v1/requests/search?query=phoenix&page=1&limit=10
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    { /* Matching NFT requests */ }
  ]
}
```

---

#### 7. Cancel Request

Cancel a pending or processing NFT request.

**Endpoint**: `PATCH /api/v1/requests/:requestId/cancel`

**Authentication**: Required (must be request owner)

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Request cancelled successfully"
}
```

**Error Responses**:
- `403 Forbidden`: Not the request owner
- `404 Not Found`: Request not found
- `409 Conflict`: Request cannot be cancelled in current status

---

#### 8. Retry Failed Request

Retry a failed NFT generation request.

**Endpoint**: `PATCH /api/v1/requests/:requestId/retry`

**Authentication**: Required (must be request owner)

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Request queued for retry"
}
```

**Error Responses**:
- `409 Conflict`: Only failed requests can be retried
- `429 Too Many Requests`: Maximum retry attempts (3) reached

---

#### 9. Get Request Statistics (Admin)

Get platform-wide statistics about NFT requests.

**Endpoint**: `GET /api/v1/requests/stats`

**Authentication**: Not enforced (should be admin-only in production)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "totalRequests": 1523,
    "byStatus": [
      { "status": "completed", "count": 1205 },
      { "status": "pending", "count": 45 },
      { "status": "processing", "count": 12 },
      { "status": "failed", "count": 261 }
    ],
    "byChain": [
      { "chainId": 11155111, "count": 890 },
      { "chainId": 10143, "count": 633 }
    ],
    "recentRequests": 127
  }
}
```

---

#### 10. Process Pending Requests (System)

Trigger batch processing of pending NFT requests.

**Endpoint**: `POST /api/v1/requests/process`

**Authentication**: Should be restricted (admin/cron job)

**Query Parameters**:
- `batchSize`: Number of requests to process (1-20, default: 5)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "processed": 5,
    "failed": 0
  },
  "message": "Processed 5 requests, 0 failed"
}
```

---

### Authentication Endpoints

#### 1. Login with Wallet

Authenticate user with wallet signature.

**Endpoint**: `POST /api/v1/auth/login`

**Request Body**:
```json
{
  "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "signature": "0x123...",
  "message": "Sign this message to authenticate..."
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "507f191e810c19729de860ea",
      "walletAddress": "0x742d35cc6634c0532925a3b844bc9e7595f0beb",
      "username": null,
      "preferences": {
        "defaultChain": 11155111,
        "notifications": true
      }
    }
  },
  "message": "Authentication successful"
}
```

---

### AI Generation Endpoints

#### 1. Generate AI Artwork

Generate AI artwork without creating NFT request (testing/preview).

**Endpoint**: `POST /api/v1/ai/generate`

**Authentication**: Required

**Request Body**:
```json
{
  "prompt": "A mystical forest with glowing magical creatures",
  "style": "fantasy",
  "model": "gemini-1.5-flash"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "imageUrl": "https://oaidalleapiprodscus.blob.core.windows.net/...",
    "ipfsHash": "QmX...",
    "tokenURI": "ipfs://QmYh...",
    "metadata": {
      "name": "Mystical Forest Realm",
      "description": "An enchanting digital artwork...",
      "image": "ipfs://QmX...",
      "attributes": [...]
    },
    "processingTime": 15000
  }
}
```

---

## Services Architecture

### Service Layer Overview

The backend follows a clean architecture pattern with services handling all business logic:

```mermaid
graph LR
    Controller[Controllers] --> Service[Services]
    Service --> Model[Models/Database]
    Service --> External[External APIs]

    style Service fill:#50C878
```

---

### AIService

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/services/AIService.ts`

Orchestrates AI image generation using Google Gemini + OpenAI DALL-E.

#### Key Methods

##### `generateNFTArtwork(request: AIGenerationRequest)`

Main method that generates complete NFT artwork with metadata.

```typescript
interface AIGenerationRequest {
  prompt: string;
  style?: string;
  model?: string;
}

interface AIGenerationResult {
  imageUrl: string;
  ipfsHash?: string;
  tokenURI?: string;
  metadata: NFTMetadata;
  processingTime: number;
}
```

**Flow**:
1. Validate prompt (length, content)
2. Enhance prompt using Gemini Pro
3. Generate image with OpenAI DALL-E 3
4. Create NFT metadata with Gemini
5. Upload to IPFS (optional, fails gracefully)
6. Return complete artwork package

**Example Usage**:
```typescript
import { aiService } from '@/services/AIService';

const result = await aiService.generateNFTArtwork({
  prompt: "A cosmic landscape with nebula colors",
  style: "surreal"
});

if (result.success) {
  console.log('Image URL:', result.data.imageUrl);
  console.log('Token URI:', result.data.tokenURI);
}
```

##### `generatePromptSuggestions(userInput: string, style?: string)`

Generate AI-powered prompt suggestions.

```typescript
const suggestions = await aiService.generatePromptSuggestions(
  "dragon",
  "fantasy"
);
// Returns: ["A majestic dragon soaring...", ...]
```

##### `analyzeArtPreferences(recentPrompts: string[])`

Analyze user's art preferences using Gemini.

```typescript
const analysis = await aiService.analyzeArtPreferences([
  "cyberpunk city",
  "neon lights",
  "futuristic robot"
]);

// Returns:
// {
//   dominantThemes: ["Sci-Fi", "Technology", "Urban"],
//   suggestedStyles: ["Cyberpunk", "Futuristic", "Neon"],
//   creativityInsights: "User shows strong interest in..."
// }
```

#### AI Model Integration

**Google Gemini Pro**:
- Prompt enhancement
- Metadata generation
- NFT name/description creation
- Art preference analysis

**OpenAI DALL-E 3**:
- High-quality image generation (1024x1024)
- HD quality, vivid style
- Fallback to placeholder on failure

#### Error Handling

- Graceful fallback if Gemini fails
- Placeholder images if OpenAI fails or billing issues
- IPFS upload continues even if fails
- Comprehensive logging at each step

---

### BlockchainService

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/services/BlockchainService.ts`

Handles all smart contract interactions on Ethereum Sepolia and Monad Testnet.

#### Configuration

```typescript
// Supported Chains
- Ethereum Sepolia: Chain ID 11155111
- Monad Testnet: Chain ID 10143
```

#### Key Methods

##### `completeAIGeneration(requestId: string, tokenURI: string)`

Completes AI generation on-chain, triggering cross-chain minting.

```typescript
const result = await blockchainService.completeAIGeneration(
  "0xa3f5b2c8...",
  "ipfs://QmYh..."
);

// Returns transaction hash
```

**Smart Contract Call**:
```solidity
function completeAIGeneration(
    bytes32 requestId,
    string memory tokenURI
) external;
```

##### `getRequestDetails(requestId: string)`

Fetch on-chain request details.

```typescript
const details = await blockchainService.getRequestDetails(requestId);

// Returns:
// {
//   requestId, sender, sourceChainId, destinationChainId,
//   prompt, recipient, timestamp, processed, tokenId,
//   tokenURI, fee, status
// }
```

##### `isChainSupported(chainId: number)`

Check if chain is supported.

```typescript
const supported = await blockchainService.isChainSupported(11155111);
// Returns: true
```

##### `healthCheck()`

Check blockchain connection status.

```typescript
const health = await blockchainService.healthCheck();
// Returns: { status: 'connected', blockNumber: 5000000, chainId: 11155111 }
```

#### Event Listeners

Currently disabled due to RPC limitations, but architecture supports:

- `NFTMintRequested`: New mint request detected
- `NFTMinted`: NFT minting completed
- `NFTMintReverted`: Minting failed
- `AIGenerationCompleted`: AI generation finished

#### Gas Optimization

- Gas estimation before transactions
- 20% buffer added for safety
- Transaction confirmation waiting

---

### NFTRequestService

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/services/NFTRequestService.ts`

Manages the complete NFT request lifecycle from creation to completion.

#### Request Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING: Create Request
    PENDING --> PROCESSING: Start AI Generation
    PROCESSING --> AI_COMPLETED: AI Success
    PROCESSING --> FAILED: AI Failed
    AI_COMPLETED --> CROSS_CHAIN_PENDING: On-Chain Complete
    CROSS_CHAIN_PENDING --> COMPLETED: NFT Minted
    CROSS_CHAIN_PENDING --> FAILED: Mint Failed
    FAILED --> PENDING: Retry (max 3)
    PENDING --> CANCELLED: User Cancel
    PROCESSING --> CANCELLED: User Cancel
```

#### Request Status Enum

```typescript
enum RequestStatus {
  PENDING = 'pending',                    // Awaiting processing
  PROCESSING = 'processing',              // AI generation in progress
  AI_COMPLETED = 'ai_completed',          // AI done, awaiting blockchain
  CROSS_CHAIN_PENDING = 'cross_chain_pending', // Cross-chain mint in progress
  COMPLETED = 'completed',                // Successfully minted
  FAILED = 'failed',                      // Failed (can retry)
  CANCELLED = 'cancelled'                 // User cancelled
}
```

#### Key Methods

##### `createRequest(walletAddress: string, requestData: NFTRequestBody)`

Create a new NFT generation request.

```typescript
const result = await nftRequestService.createRequest(
  "0x742d35cc...",
  {
    prompt: "A cosmic landscape",
    destinationChainId: 11155111,
    recipient: "0x742d35cc..."
  }
);
```

**Validation**:
- User exists
- Chain is supported
- Prompt length (10-500 characters)
- Valid wallet address

##### `processPendingRequests(batchSize: number)`

Process pending requests in batches (called by cron job).

```typescript
const result = await nftRequestService.processPendingRequests(5);
// Processes up to 5 pending requests concurrently
```

**Processing Steps per Request**:
1. Update status to PROCESSING
2. Call AIService.generateNFTArtwork()
3. Save AI generation data (image, IPFS)
4. Update status to AI_COMPLETED
5. Call BlockchainService.completeAIGeneration()
6. Wait for blockchain confirmation

##### `cancelRequest(requestId: string, walletAddress: string)`

Cancel a pending/processing request.

**Rules**:
- Only owner can cancel
- Only PENDING or PROCESSING can be cancelled
- Updates status to CANCELLED

##### `retryRequest(requestId: string, walletAddress: string)`

Retry a failed request (max 3 attempts).

```typescript
const result = await nftRequestService.retryRequest(requestId, wallet);
```

**Retry Logic**:
- Only FAILED requests can be retried
- Maximum 3 retry attempts
- Increments retry counter
- Resets status to PENDING

##### `getRequestStatistics()`

Get platform statistics.

```typescript
const stats = await nftRequestService.getRequestStatistics();

// Returns:
// {
//   totalRequests: 1523,
//   byStatus: [{ status: "completed", count: 1205 }, ...],
//   byChain: [{ chainId: 11155111, count: 890 }, ...],
//   recentRequests: 127
// }
```

---

### IPFSService

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/services/IPFSService.ts`

Handles all IPFS operations using Pinata SDK v3.

#### Key Methods

##### `uploadImageFromUrl(imageUrl: string)`

Upload image from URL to IPFS.

```typescript
const result = await ipfsService.uploadImageFromUrl(
  "https://oaidalleapiprodscus.blob.core.windows.net/..."
);

// Returns:
// {
//   hash: "QmX...",
//   url: "ipfs://QmX...",
//   size: 524288
// }
```

**Process**:
1. Download image from URL
2. Convert to Buffer
3. Upload to Pinata
4. Return IPFS CID

##### `uploadMetadata(metadata: NFTMetadata)`

Upload NFT metadata JSON to IPFS.

```typescript
const result = await ipfsService.uploadMetadata({
  name: "Cosmic Artwork",
  description: "An AI-generated masterpiece",
  image: "ipfs://QmX...",
  attributes: [...]
});

// Returns IPFS hash for metadata
```

**Metadata Validation**:
- Name required (non-empty)
- Description required
- Image required
- Attributes must have trait_type and value

##### `retrieveData(hash: string)`

Retrieve data from IPFS using gateway.

```typescript
const data = await ipfsService.retrieveData("QmX...");
```

##### `getStorageStats()`

Get storage usage statistics.

```typescript
const stats = await ipfsService.getStorageStats();
// Returns: { totalFiles: 450, totalSize: 123456789 }
```

#### Configuration

Uses Pinata SDK v3 with:
- JWT authentication
- Public gateway: `https://gateway.pinata.cloud`
- Automatic authentication testing
- File and JSON upload support

---

## Database Models

### NFTRequest Model

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/models/NFTRequest.ts`

Core model representing an NFT generation request.

#### Schema

```typescript
interface INFTRequest {
  _id: ObjectId;
  requestId: string;              // Unique SHA-256 hash
  userId: ObjectId;               // Reference to User
  walletAddress: string;          // Creator wallet (indexed)
  prompt: string;                 // AI prompt (10-500 chars, text indexed)
  destinationChainId: number;     // Target chain (indexed)
  recipient: string;              // Recipient address
  status: RequestStatus;          // Current status (indexed)
  fee?: number;                   // Request fee in wei
  aiGenerationData?: {
    model: string;                // AI model used
    generatedImageUrl?: string;   // Generated image URL
    ipfsHash?: string;            // IPFS image hash
    tokenURI?: string;            // IPFS metadata URI
    processingTime?: number;      // Generation time (ms)
    retryCount: number;           // Number of retries
  };
  blockchainData?: {
    transactionHash?: string;     // Mint transaction hash
    tokenId?: number;             // Minted token ID
    contractAddress?: string;     // NFT contract address
    gasUsed?: number;             // Gas consumed
    blockNumber?: number;         // Block number
    confirmations?: number;       // Confirmations count
  };
  metadata?: NFTMetadata;         // ERC-721 metadata
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  errorMessage?: string;          // Error if failed
  likes?: string[];               // Array of wallet addresses
  views?: number;                 // View count
  metadataUrl?: string;           // Metadata URL
}
```

#### Indexes

```typescript
// Single field indexes
requestId: unique, indexed
userId: indexed
walletAddress: indexed (lowercase)
destinationChainId: indexed
status: indexed

// Compound indexes (optimized queries)
{ userId: 1, status: 1 }
{ walletAddress: 1, createdAt: -1 }
{ destinationChainId: 1, status: 1 }
{ status: 1, createdAt: -1 }
{ requestId: 1, status: 1 }

// Text search index
{ prompt: 'text' }
```

#### Instance Methods

```typescript
// Update request status
await request.updateStatus(RequestStatus.COMPLETED);

// Set AI generation data
await request.setAIGenerationData({
  generatedImageUrl: "https://...",
  ipfsHash: "QmX...",
  processingTime: 12500
});

// Set blockchain data
await request.setBlockchainData({
  transactionHash: "0x123...",
  tokenId: 123,
  gasUsed: 250000
});

// Set NFT metadata
await request.setMetadata(metadata);
```

#### Static Methods

```typescript
// Find by request ID
const request = await NFTRequest.findByRequestId(requestId);

// Find by wallet address
const requests = await NFTRequest.findByWallet(walletAddress, {
  skip: 0,
  limit: 20
});

// Find by status
const pending = await NFTRequest.findByStatus(RequestStatus.PENDING);

// Get statistics
const stats = await NFTRequest.getRequestStats();
// Returns: [{ _id: "completed", count: 1205 }, ...]

// Get pending requests for processing
const pending = await NFTRequest.findPendingRequests(10);
```

#### Pre-save Middleware

- Normalizes wallet address to lowercase
- Auto-sets completion date when status becomes COMPLETED
- Timestamps maintained by Mongoose

---

### User Model

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/models/User.ts`

User account and preferences.

```typescript
interface IUser {
  _id: ObjectId;
  walletAddress: string;       // Unique, lowercase, indexed
  email?: string;              // Optional email
  username?: string;           // Optional username
  avatar?: string;             // Avatar URL
  isActive: boolean;           // Account status
  preferences: {
    defaultChain: number;      // Default chain ID
    aiStyle: string;           // Preferred AI style
    notifications: boolean;    // Email notifications
    publicProfile: boolean;    // Public profile visibility
    theme?: 'light' | 'dark';
  };
  createdAt: Date;
  updatedAt: Date;
  lastActivityAt?: Date;
}
```

**Key Methods**:
```typescript
// Find by wallet address
const user = await User.findByWallet("0x742d35cc...");

// Update last activity
await user.updateLastActivity();

// Check if active
if (user.isActive) { /* ... */ }
```

---

### Collection Model

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/models/Collection.ts`

NFT collection metadata.

```typescript
interface ICollection {
  _id: ObjectId;
  name: string;
  description: string;
  chainId: number;
  contractAddress: string;
  creatorId: ObjectId;           // Reference to User
  totalSupply: number;
  totalMinted: number;
  royalty: number;               // Royalty percentage
  isActive: boolean;
  metadata: {
    image?: string;
    banner?: string;
    website?: string;
    discord?: string;
    twitter?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Middleware

### Authentication Middleware

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/middleware/auth.ts`

JWT-based authentication system.

#### `authenticateUser`

Validates JWT token and attaches user to request.

```typescript
import { authenticateUser } from '@/middleware/auth';

router.get('/protected', authenticateUser, (req, res) => {
  console.log('User:', req.user);
  res.json({ user: req.user });
});
```

**Token Verification Flow**:
1. Extract Bearer token from Authorization header
2. Verify JWT signature with secret
3. Fetch user from database by wallet address
4. Check if user is active
5. Update last activity timestamp
6. Attach user to `req.user`

**Error Responses**:
- `401`: No token provided
- `401`: Invalid token
- `401`: Token expired
- `401`: User not found
- `401`: Account deactivated
- `500`: Authentication failed

#### `generateToken`

Generate JWT token for authenticated user.

```typescript
import { generateToken } from '@/middleware/auth';

const token = generateToken(walletAddress, userId);
// Returns: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Token Payload**:
```typescript
{
  walletAddress: string;
  userId: string;
  iat: number;        // Issued at
  exp: number;        // Expiry (7 days)
}
```

#### `optionalAuth`

Attaches user if token exists, but doesn't require authentication.

```typescript
router.get('/public', optionalAuth, (req, res) => {
  if (req.user) {
    // User is authenticated
  } else {
    // Anonymous user
  }
});
```

#### `requireAdmin`

Requires authenticated user with admin privileges.

```typescript
router.post('/admin/action', requireAdmin, adminController.action);
```

**Admin Check**:
- Verifies user is authenticated
- Checks wallet address against `ADMIN_WALLETS` env variable
- Returns 403 if not admin

#### `rateLimitByUser`

Per-user rate limiting.

```typescript
router.post(
  '/generate',
  authenticateUser,
  rateLimitByUser(10, 60000), // 10 requests per minute
  controller.generate
);
```

**Features**:
- User-based limits (by userId)
- IP-based limits for unauthenticated
- Sliding window
- Returns 429 when limit exceeded

---

### Validation Middleware

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/middleware/validation.ts`

Request validation using express-validator.

```typescript
import { body, param, query } from 'express-validator';
import { validateRequest } from '@/middleware/validation';

router.post(
  '/requests',
  [
    body('prompt')
      .isString()
      .isLength({ min: 10, max: 1000 }),
    body('destinationChainId')
      .isInt({ min: 1 }),
  ],
  validateRequest,
  controller.createRequest
);
```

**Validation Types**:
- Body parameters
- Query parameters
- Route parameters
- Custom validators

**Error Response**:
```json
{
  "success": false,
  "error": "Validation failed",
  "data": [
    {
      "field": "prompt",
      "message": "Prompt must be 10-1000 characters",
      "value": "hi"
    }
  ]
}
```

---

### CORS Middleware

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/middleware/cors.ts`

Configures Cross-Origin Resource Sharing.

```typescript
import cors from 'cors';
import { config } from '@/config/env';

const corsOptions = {
  origin: config.cors.origin, // From CORS_ORIGIN env
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
```

**Allowed Origins** (configurable):
- `http://localhost:3000` (development)
- `https://chainweave.ai` (production)

---

### Rate Limiter

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/middleware/rateLimiter.ts`

Global rate limiting for API endpoints.

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later.',
});

app.use('/api/', limiter);
```

---

## Configuration

### Environment Variables

**File**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/backend/src/config/env.ts`

All configuration validated with Joi schema.

#### Required Variables

```bash
# Server
NODE_ENV=development
PORT=5000
HOST=localhost

# Database
MONGODB_URI=mongodb://localhost:27017/chainweave

# JWT
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here

# AI Services
GEMINI_API_KEY=AIza...
OPENAI_API_KEY=sk-...

# IPFS (Pinata)
PINATA_API_KEY=your_api_key
PINATA_API_SECRET=your_api_secret
PINATA_JWT=eyJhbGc...

# Blockchain
ETHEREUM_SEPOLIA_RPC=https://ethereum-sepolia.publicnode.com
MONAD_TESTNET_RPC=https://testnet.monad.xyz
CHAINWEAVE_NFT_ETHEREUM=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
CHAINWEAVE_NFT_MONAD=0x1234567890123456789012345678901234567890
DEPLOYER_PRIVATE_KEY=0xabc...

# CORS
CORS_ORIGIN=http://localhost:3000,https://chainweave.ai

# Admin
ADMIN_WALLETS=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
```

#### Optional Variables

```bash
# Redis (for caching, future enhancement)
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=

# JWT Expiry
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d

# Gemini Model
GEMINI_MODEL=gemini-1.5-flash

# NFT.Storage (alternative IPFS)
NFT_STORAGE_API_KEY=eyJhbGc...

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100

# AI Settings
AI_GENERATION_TIMEOUT=30000  # 30 seconds
MAX_PROMPT_LENGTH=500
MIN_PROMPT_LENGTH=10

# Logging
LOG_LEVEL=info
LOG_FILE=logs/chainweave.log

# File Upload
MAX_FILE_SIZE=10485760  # 10MB
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/webp
```

### Configuration Access

```typescript
import { config } from '@/config/env';

// Access configuration
const geminiKey = config.ai.gemini.apiKey;
const ethereumRpc = config.blockchain.ethereumSepolia.rpcUrl;
const jwtSecret = config.jwt.secret;
```

### Supported Blockchain Networks

```typescript
// Ethereum Sepolia Testnet
{
  chainId: 11155111,
  name: "Ethereum Sepolia",
  rpcUrl: process.env.ETHEREUM_SEPOLIA_RPC,
  contractAddress: process.env.CHAINWEAVE_NFT_ETHEREUM,
  isActive: true
}

// Monad Testnet
{
  chainId: 10143,
  name: "Monad Testnet",
  rpcUrl: process.env.MONAD_TESTNET_RPC,
  contractAddress: process.env.CHAINWEAVE_NFT_MONAD,
  isActive: true
}
```

---

## Error Handling

### Error Types

```typescript
// Custom Error Class
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Usage
throw new AppError('Request not found', 404);
```

### Standard Error Response Format

```json
{
  "success": false,
  "error": "Error message here",
  "code": "ERROR_CODE"
}
```

### HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful request |
| 201 | Created | Resource created |
| 400 | Bad Request | Validation error, invalid input |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | No permission |
| 404 | Not Found | Resource not found |
| 409 | Conflict | State conflict (e.g., can't cancel) |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

### Error Logging

```typescript
import { logger } from '@/utils/logger';

try {
  // Operation
} catch (error) {
  logger.error('Operation failed', {
    userId: req.user?._id,
    error: error instanceof Error ? error.message : 'Unknown error',
    stack: error instanceof Error ? error.stack : undefined,
  });

  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
}
```

### Global Error Handler

```typescript
// Uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  logger.error('UNCAUGHT EXCEPTION', {
    error: err.name,
    message: err.message,
    stack: err.stack,
  });
  process.exit(1);
});

// Unhandled promise rejections
process.on('unhandledRejection', (reason: any) => {
  logger.error('UNHANDLED REJECTION', {
    reason: reason?.message || reason,
  });
  process.exit(1);
});
```

---

## Deployment

### Google Cloud Run Deployment

ChainWeave AI backend is deployed on Google Cloud Run as a containerized application.

#### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start application
CMD ["npm", "start"]
```

#### Build and Deploy

```bash
# Build Docker image
docker build -t chainweave-backend .

# Tag for Google Container Registry
docker tag chainweave-backend gcr.io/PROJECT_ID/chainweave-backend

# Push to GCR
docker push gcr.io/PROJECT_ID/chainweave-backend

# Deploy to Cloud Run
gcloud run deploy chainweave-backend \
  --image gcr.io/PROJECT_ID/chainweave-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 2 \
  --timeout 300 \
  --max-instances 10 \
  --min-instances 1 \
  --set-env-vars NODE_ENV=production
```

#### Environment Variables in Cloud Run

Set via Cloud Run console or gcloud:

```bash
gcloud run services update chainweave-backend \
  --set-env-vars="
    MONGODB_URI=mongodb+srv://...,
    JWT_SECRET=...,
    GEMINI_API_KEY=...,
    OPENAI_API_KEY=...,
    PINATA_JWT=...,
    ETHEREUM_SEPOLIA_RPC=...,
    CHAINWEAVE_NFT_ETHEREUM=...
  "
```

#### Cloud Run Configuration

- **Memory**: 2 GiB (for AI processing)
- **CPU**: 2 vCPU
- **Timeout**: 300 seconds (5 minutes for AI generation)
- **Concurrency**: 80 requests per instance
- **Min Instances**: 1 (to avoid cold starts)
- **Max Instances**: 10 (auto-scaling)

### CI/CD Pipeline (GitHub Actions)

```yaml
name: Deploy to Cloud Run

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Cloud SDK
        uses: google-github-actions/setup-gcloud@v1

      - name: Build and Push
        run: |
          gcloud builds submit --tag gcr.io/$PROJECT_ID/chainweave-backend

      - name: Deploy to Cloud Run
        run: |
          gcloud run deploy chainweave-backend \
            --image gcr.io/$PROJECT_ID/chainweave-backend \
            --platform managed \
            --region us-central1
```

### Database (MongoDB Atlas)

Hosted on MongoDB Atlas with:
- **Tier**: M10 (Production)
- **Region**: us-east-1
- **Backup**: Continuous
- **Monitoring**: Enabled

**Connection String**:
```
mongodb+srv://username:password@cluster.mongodb.net/chainweave?retryWrites=true&w=majority
```

### Monitoring & Logging

- **Cloud Logging**: All logs automatically sent to Google Cloud Logging
- **Cloud Monitoring**: CPU, memory, request metrics
- **Uptime Checks**: Health endpoint monitoring every 1 minute
- **Alerting**: Email alerts on errors or downtime

### Health Check Endpoint

```http
GET /health
```

**Response**:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "services": {
    "database": "connected",
    "redis": "disconnected",
    "blockchain": "connected",
    "ai": "available",
    "ipfs": "available"
  },
  "uptime": 3600000,
  "version": "1.0.0"
}
```

---

## Troubleshooting

### Common Issues

#### 1. AI Generation Fails

**Symptoms**:
- Requests stuck in PROCESSING
- Error: "AI generation failed"

**Causes**:
- OpenAI API key invalid or out of credits
- Gemini API key invalid
- Network timeout

**Solutions**:
```bash
# Check OpenAI credits
curl https://api.openai.com/v1/usage \
  -H "Authorization: Bearer $OPENAI_API_KEY"

# Verify Gemini key
# Key should start with "AIza" and be 39 characters

# Check logs
docker logs chainweave-backend | grep "AI generation"

# Retry failed requests
curl -X PATCH https://api.chainweave.ai/api/v1/requests/{requestId}/retry \
  -H "Authorization: Bearer $TOKEN"
```

#### 2. IPFS Upload Fails

**Symptoms**:
- NFTs created but no tokenURI
- Error: "IPFS upload failed"

**Causes**:
- Pinata JWT expired
- Network connectivity
- File size too large

**Solutions**:
```bash
# Test Pinata connection
curl https://api.pinata.cloud/data/testAuthentication \
  -H "Authorization: Bearer $PINATA_JWT"

# Check Pinata dashboard for usage limits
# Free tier: 1 GB storage

# IPFS gracefully fails - NFTs still work with direct URLs
```

#### 3. Blockchain Transaction Fails

**Symptoms**:
- Requests stuck in AI_COMPLETED
- Error: "Blockchain completion failed"

**Causes**:
- Insufficient gas in deployer wallet
- RPC endpoint down
- Contract not deployed

**Solutions**:
```bash
# Check deployer wallet balance
cast balance $DEPLOYER_ADDRESS --rpc-url $ETHEREUM_SEPOLIA_RPC

# Test RPC connection
curl -X POST $ETHEREUM_SEPOLIA_RPC \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'

# Verify contract address
cast code $CHAINWEAVE_NFT_ETHEREUM --rpc-url $ETHEREUM_SEPOLIA_RPC
```

#### 4. Database Connection Issues

**Symptoms**:
- 500 errors on all endpoints
- "Failed to connect to MongoDB"

**Causes**:
- Wrong connection string
- IP not whitelisted in MongoDB Atlas
- Database down

**Solutions**:
```bash
# Test MongoDB connection
mongosh "$MONGODB_URI"

# Check IP whitelist in MongoDB Atlas
# Add 0.0.0.0/0 for testing (not recommended for production)

# View database logs
# MongoDB Atlas > Clusters > View Logs
```

#### 5. JWT Authentication Fails

**Symptoms**:
- 401 errors on authenticated endpoints
- "Invalid token"

**Causes**:
- JWT_SECRET mismatch
- Token expired
- User not found in database

**Solutions**:
```bash
# Verify JWT secret consistency
echo $JWT_SECRET

# Decode token to check payload
# Use jwt.io

# Re-authenticate
curl -X POST https://api.chainweave.ai/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"walletAddress":"0x...","signature":"0x...","message":"..."}'
```

### Debug Mode

Enable verbose logging:

```bash
LOG_LEVEL=debug npm start
```

### Logs Location

```bash
# Local development
tail -f logs/chainweave.log

# Docker
docker logs -f chainweave-backend

# Cloud Run
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=chainweave-backend" --limit 50 --format json
```

### Performance Monitoring

```typescript
// Monitor request processing time
logger.info('Request completed', {
  requestId,
  processingTime: Date.now() - startTime,
  status: 'success'
});
```

### Testing Endpoints

```bash
# Health check
curl https://api.chainweave.ai/health

# Test AI generation (authenticated)
curl -X POST https://api.chainweave.ai/api/v1/requests \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Test artwork",
    "destinationChainId": 11155111
  }'

# Check request status
curl https://api.chainweave.ai/api/v1/requests/id/{requestId}

# Get statistics
curl https://api.chainweave.ai/api/v1/requests/stats
```

---

## Additional Resources

### Related Documentation

- [Frontend Documentation](./FRONTEND.md)
- [Smart Contract Documentation](./CONTRACTS.md)
- [API Reference](./API.md)
- [Architecture Overview](./ARCHITECTURE.md)

### External Links

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Ethers.js Documentation](https://docs.ethers.org/v6/)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [Google Gemini API](https://ai.google.dev/docs)
- [Pinata IPFS Documentation](https://docs.pinata.cloud/)

### Contact & Support

- **GitHub Issues**: [chainweave-ai/issues](https://github.com/chainweave-ai/issues)
- **Discord**: Join our community
- **Email**: support@chainweave.ai

---

**Generated with ChainWeave AI Documentation Generator**
*Last Updated: 2024-01-15*
