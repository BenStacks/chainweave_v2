# ChainWeave AI - System Architecture

## Overview

ChainWeave AI is a full-stack Web3 application built with a modern microservices architecture, featuring:
- **Frontend**: Next.js 14 with TypeScript
- **Backend**: Express.js REST API
- **Blockchain**: EVM-compatible smart contracts (Monad, Sepolia)
- **Indexer**: Envio for real-time event processing
- **Database**: MongoDB (Backend) + PostgreSQL (Envio)

## Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
        Wallet[MetaMask Wallet]
    end

    subgraph "Frontend - Next.js 14"
        UI[UI Components]
        Hooks[Custom Hooks]
        Providers[Context Providers]
        APIClient[API Client]

        UI --> Hooks
        Hooks --> Providers
        Providers --> APIClient
    end

    subgraph "Smart Account Layer"
        Privy[Privy SDK]
        SmartAcc[Smart Account ERC-4337]
        Delegation[MetaMask Delegation ERC-7710]

        Privy --> SmartAcc
        SmartAcc --> Delegation
    end

    subgraph "Backend - Express API"
        Routes[API Routes]
        Controllers[Controllers]
        Services[Business Logic]
        Models[MongoDB Models]

        Routes --> Controllers
        Controllers --> Services
        Services --> Models
    end

    subgraph "External Services"
        OpenAI[OpenAI DALL-E]
        Gemini[Google Gemini]
        Pinata[Pinata IPFS]
    end

    subgraph "Blockchain Layer"
        MonadRPC[Monad RPC]
        SepoliaRPC[Sepolia RPC]
        MonadContract[ChainWeave NFT Contract - Monad]
        SepoliaContract[ChainWeave NFT Contract - Sepolia]

        MonadRPC --> MonadContract
        SepoliaRPC --> SepoliaContract
    end

    subgraph "Indexer - Envio"
        EventListener[Event Listener]
        Handlers[Event Handlers]
        PostgresDB[(PostgreSQL)]
        GraphQL[GraphQL API - Hasura]

        EventListener --> Handlers
        Handlers --> PostgresDB
        PostgresDB --> GraphQL
    end

    subgraph "Data Storage"
        MongoDB[(MongoDB)]
        IPFS[(IPFS Network)]
    end

    Browser --> UI
    Wallet --> Delegation

    APIClient --> Routes

    Services --> OpenAI
    Services --> Gemini
    Services --> Pinata
    Services --> MongoDB

    Delegation --> MonadContract
    Delegation --> SepoliaContract

    Services --> MonadRPC
    Services --> SepoliaRPC

    MonadContract --> EventListener
    SepoliaContract --> EventListener

    Pinata --> IPFS

    APIClient --> GraphQL

    style UI fill:#e1f5ff
    style Routes fill:#ffe1f5
    style MonadContract fill:#f5ffe1
    style EventListener fill:#ffe1e1
    style MongoDB fill:#fff4e1
    style PostgresDB fill:#fff4e1
```

## Component Overview

### 1. Frontend Layer (Next.js 14)

**Purpose**: User interface and Web3 interaction

**Key Technologies**:
- Next.js 14 (App Router)
- React 18 with Server Components
- TypeScript for type safety
- Tailwind CSS + Radix UI
- Ethers.js v6 for blockchain interaction
- Privy SDK for smart accounts

**Structure**:
```
frontend/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # Landing page
│   ├── dashboard/         # Dashboard pages
│   │   ├── page.tsx       # Dashboard home
│   │   ├── create/        # NFT creation
│   │   ├── collection/    # NFT gallery
│   │   └── gallery/       # Public gallery
│   └── api/               # API routes (if any)
│
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── dashboard/        # Dashboard components
│   ├── wallet/           # Wallet connection
│   └── landing/          # Landing page
│
├── src/
│   ├── hooks/            # Custom React hooks
│   │   ├── usePrivyWallet.ts
│   │   ├── useSmartAccount.v2.ts
│   │   └── useDelegation.v2.ts
│   │
│   └── providers/        # Context providers
│       ├── PrivyProvider.tsx
│       ├── SmartAccountProvider.tsx
│       └── AuthProvider.tsx
│
├── services/             # API service layer
│   └── api.ts           # Backend API client
│
└── constants/           # Configuration
    └── web3.ts          # Chain configs, contract addresses
```

**Key Responsibilities**:
- Render UI and handle user interactions
- Manage wallet connections (MetaMask, etc.)
- Coordinate smart account setup and delegation
- Call backend APIs for AI generation and data
- Execute blockchain transactions
- Query Envio GraphQL for indexed data

---

### 2. Smart Account Layer

**Purpose**: Enable gasless transactions via MetaMask Delegation

**Components**:

#### Privy SDK
- Manages smart account creation
- Handles authentication and session management
- Provides embedded wallet for users without external wallets

#### Smart Account (ERC-4337)
- Account Abstraction implementation
- Executes transactions on behalf of users
- Batches multiple operations
- Gas sponsorship capabilities

#### MetaMask Delegation (ERC-7710)
- Users sign delegation permissions once
- Smart account can execute transactions without per-tx signatures
- Zero gas fees for users
- Fully on-chain and verifiable

**Flow**:
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Privy
    participant MetaMask
    participant SmartAccount
    participant Contract

    User->>Frontend: Connect Wallet
    Frontend->>Privy: Initialize
    Privy->>MetaMask: Request wallet
    MetaMask-->>User: Approve connection

    Frontend->>Privy: Create Smart Account
    Privy-->>Frontend: Smart Account address

    Frontend->>MetaMask: Request Delegation
    MetaMask-->>User: Sign delegation
    User->>MetaMask: Approve
    MetaMask-->>Frontend: Delegation signature

    Frontend->>SmartAccount: Store delegation
    SmartAccount-->>Frontend: Ready for gasless txs

    User->>Frontend: Mint NFT (gasless)
    Frontend->>SmartAccount: Prepare transaction
    SmartAccount->>Contract: Execute mint (no gas from user)
    Contract-->>SmartAccount: Transaction hash
    SmartAccount-->>Frontend: Success
    Frontend-->>User: Show NFT & tx hash
```

---

### 3. Backend Layer (Express.js)

**Purpose**: Business logic, AI generation, IPFS management

**Key Technologies**:
- Express.js for REST API
- TypeScript for type safety
- MongoDB + Mongoose for data persistence
- Ethers.js v6 for blockchain interaction
- OpenAI and Gemini APIs
- Pinata for IPFS uploads

**Structure**:
```
backend/
├── src/
│   ├── config/              # Configuration
│   │   ├── env.ts          # Environment variables
│   │   └── database.ts     # MongoDB connection
│   │
│   ├── controllers/         # Route handlers
│   │   ├── NFTRequestController.ts
│   │   ├── AIController.ts
│   │   └── UserController.ts
│   │
│   ├── services/            # Business logic
│   │   ├── AIService.ts           # AI image generation
│   │   ├── IPFSService.ts         # IPFS uploads
│   │   ├── BlockchainService.ts   # Contract interactions
│   │   └── NFTRequestService.ts   # NFT management
│   │
│   ├── models/              # MongoDB schemas
│   │   ├── NFTRequest.ts
│   │   ├── User.ts
│   │   └── Activity.ts
│   │
│   ├── routes/              # Express routes
│   │   ├── nft.routes.ts
│   │   ├── ai.routes.ts
│   │   └── user.routes.ts
│   │
│   ├── middleware/          # Express middleware
│   │   ├── auth.ts         # JWT authentication
│   │   ├── validation.ts   # Request validation
│   │   └── errorHandler.ts # Error handling
│   │
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   │
│   └── utils/               # Helper functions
│       ├── logger.ts
│       └── blockchain.ts
│
└── tests/                   # Test suites
    └── integration/
```

**API Endpoints**:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/generate` | Generate AI image |
| POST | `/api/v1/requests` | Create NFT request |
| POST | `/api/v1/requests/process` | Process pending requests |
| GET | `/api/v1/requests/user/:address` | Get user's NFTs |
| GET | `/api/v1/requests/id/:requestId` | Get NFT by ID |
| POST | `/api/v1/requests/:id/like` | Like/unlike NFT |
| POST | `/api/v1/auth/verify` | Verify wallet signature |

**Key Responsibilities**:
- Handle AI image generation requests
- Upload images and metadata to IPFS
- Store NFT requests in MongoDB
- Interact with smart contracts (fallback minting)
- Authenticate users via wallet signatures
- Provide NFT collection data

---

### 4. Blockchain Layer

**Purpose**: On-chain NFT storage and ownership

**Smart Contracts**:

#### ChainWeave NFT Contract
```solidity
// Simplified structure
contract ChainWeaveNFT is ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;

    event NFTMinted(
        uint256 indexed tokenId,
        address indexed owner,
        string tokenURI
    );

    function mintNFT(
        address recipient,
        string memory tokenURI
    ) public returns (uint256);

    function safeMintWithMetadata(
        address to,
        string memory uri
    ) public returns (uint256);
}
```

**Deployed Contracts**:
- **Monad Testnet** (Chain ID: 10143): `0x...`
- **Ethereum Sepolia** (Chain ID: 11155111): `0x...`

**Events**:
```solidity
event NFTMinted(uint256 indexed tokenId, address indexed owner, string tokenURI);
event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
event MetadataUpdate(uint256 indexed tokenId, string newTokenURI);
```

---

### 5. Indexer Layer (Envio)

**Purpose**: Real-time blockchain event indexing and querying

**Key Technologies**:
- Envio indexer platform
- PostgreSQL for indexed data
- Hasura GraphQL for queries
- TypeScript/ReScript for handlers

**Structure**:
```
envio/
├── config.yaml              # Indexer configuration
├── schema.graphql           # GraphQL schema
├── src/
│   └── EventHandlers.ts    # Event processing logic
└── generated/              # Auto-generated code
    ├── src/
    │   ├── Types.gen.ts
    │   └── Handlers.gen.ts
    └── schema.sql
```

**Configuration** (`config.yaml`):
```yaml
name: chainweave-indexer
networks:
  - id: 10143
    rpc_config:
      url: https://testnet-rpc.monad.xyz
    contracts:
      - name: ChainWeaveNFT
        address: "0x..."
        events:
          - NFTMinted
          - Transfer
          - MetadataUpdate

  - id: 11155111
    rpc_config:
      url: https://sepolia.infura.io/v3/...
    contracts:
      - name: ChainWeaveNFT
        address: "0x..."
        events:
          - NFTMinted
          - Transfer
          - MetadataUpdate
```

**Event Handlers**:
```typescript
// Simplified example
export async function handleNFTMinted(
  event: NFTMintedEvent,
  context: Context
) {
  const { tokenId, owner, tokenURI } = event.params;

  await context.NFT.create({
    id: `${event.chainId}-${tokenId}`,
    tokenId: tokenId.toString(),
    owner: owner.toLowerCase(),
    tokenURI,
    chainId: event.chainId,
    transactionHash: event.transaction.hash,
    blockNumber: event.block.number,
    timestamp: event.block.timestamp,
  });
}
```

**GraphQL Queries**:
```graphql
# Get user's NFTs
query GetUserNFTs($owner: String!) {
  NFT(where: { owner: { _eq: $owner } }) {
    id
    tokenId
    tokenURI
    chainId
    transactionHash
    timestamp
  }
}

# Get recent mints
query GetRecentMints($limit: Int!) {
  NFT(order_by: { timestamp: desc }, limit: $limit) {
    id
    tokenId
    owner
    tokenURI
    transactionHash
  }
}
```

**Key Responsibilities**:
- Listen to blockchain events in real-time
- Process and store event data in PostgreSQL
- Provide GraphQL API for querying indexed data
- Enable efficient frontend queries without RPC calls

---

## Data Flow

### Complete NFT Creation Flow

```mermaid
sequenceDiagram
    autonumber
    participant User
    participant UI as Frontend
    participant SA as Smart Account
    participant API as Backend API
    participant AI as AI Service
    participant IPFS
    participant Contract as Smart Contract
    participant Envio as Envio Indexer
    participant GQL as GraphQL API

    User->>UI: 1. Enter prompt & settings
    UI->>API: 2. POST /api/v1/generate
    API->>AI: 3. Generate image
    AI-->>API: 4. Image URL

    API->>IPFS: 5. Upload image
    IPFS-->>API: 6. IPFS hash

    API->>IPFS: 7. Upload metadata
    IPFS-->>API: 8. Token URI

    API-->>UI: 9. Return artwork data
    UI-->>User: 10. Show preview

    User->>UI: 11. Click "Mint NFT" (gasless)
    UI->>SA: 12. Prepare mint transaction
    SA->>Contract: 13. Execute mint (gasless)
    Contract-->>SA: 14. Transaction receipt
    SA-->>UI: 15. Transaction hash

    Contract->>Envio: 16. Emit NFTMinted event
    Envio->>Envio: 17. Process event
    Envio->>GQL: 18. Store in PostgreSQL

    UI->>GQL: 19. Query NFT data
    GQL-->>UI: 20. Return NFT metadata
    UI-->>User: 21. Display NFT & tx link
```

### Traditional Backend Minting Flow (Fallback)

```mermaid
sequenceDiagram
    participant User
    participant UI as Frontend
    participant API as Backend API
    participant DB as MongoDB
    participant Contract

    User->>UI: Create NFT request
    UI->>API: POST /api/v1/requests
    API->>DB: Store request (status: pending)
    DB-->>API: Request ID
    API-->>UI: Request created

    Note over API,Contract: Backend processing
    API->>API: Process pending requests
    API->>Contract: Send mint transaction
    Contract-->>API: Transaction hash
    API->>DB: Update status to "completed"

    UI->>API: Poll for status
    API->>DB: Query request
    DB-->>API: Request with tx hash
    API-->>UI: Return transaction hash
    UI-->>User: Show transaction
```

---

## Database Schemas

### MongoDB (Backend)

#### NFTRequest Model
```typescript
{
  _id: ObjectId,
  requestId: string,              // Unique hash
  walletAddress: string,          // Owner address
  prompt: string,                 // AI prompt
  style: string,                  // Art style
  destinationChainId: number,     // Target chain

  status: 'pending' | 'processing' | 'completed' | 'failed',

  // AI Generation
  aiGenerationData: {
    model: string,
    generatedImageUrl: string,
    ipfsHash?: string,
    tokenURI?: string,
    processingTime: number,
  },

  // Blockchain
  transactionHash?: string,
  tokenId?: string,
  contractAddress?: string,

  // Metadata
  metadata: {
    name: string,
    description: string,
    image: string,
    attributes: Array<{trait_type: string, value: string}>,
  },

  // Social
  likes: string[],               // Array of wallet addresses
  views: number,

  createdAt: Date,
  updatedAt: Date,
}
```

### PostgreSQL (Envio)

#### NFT Table
```sql
CREATE TABLE nft (
  id VARCHAR PRIMARY KEY,           -- chainId-tokenId
  token_id VARCHAR NOT NULL,
  owner VARCHAR NOT NULL,
  token_uri TEXT,
  chain_id INTEGER NOT NULL,
  contract_address VARCHAR NOT NULL,
  transaction_hash VARCHAR NOT NULL,
  block_number BIGINT NOT NULL,
  timestamp BIGINT NOT NULL,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_nft_owner ON nft(owner);
CREATE INDEX idx_nft_chain ON nft(chain_id);
CREATE INDEX idx_nft_timestamp ON nft(timestamp DESC);
```

---

## Security Architecture

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant MongoDB

    User->>Frontend: Connect wallet
    Frontend->>Backend: Request nonce
    Backend->>MongoDB: Generate & store nonce
    MongoDB-->>Backend: Nonce
    Backend-->>Frontend: Return nonce

    Frontend->>User: Request signature
    User->>Frontend: Sign message with nonce

    Frontend->>Backend: Send signature + address
    Backend->>Backend: Verify signature
    Backend->>Backend: Generate JWT token
    Backend-->>Frontend: Return JWT

    Frontend->>Backend: API requests with JWT
    Backend->>Backend: Validate JWT
    Backend-->>Frontend: Protected resource
```

### Security Features

1. **Wallet Authentication**
   - Signed message verification
   - Nonce-based replay attack prevention
   - JWT token management

2. **API Security**
   - Rate limiting (express-rate-limit)
   - CORS configuration
   - Input validation (express-validator)
   - SQL injection prevention (parameterized queries)

3. **Smart Contract Security**
   - Access control (Ownable)
   - Reentrancy guards
   - Input validation
   - Event emission for transparency

4. **Environment Security**
   - API keys in environment variables
   - Private keys never exposed to frontend
   - Secure RPC endpoints

---

## Performance Optimizations

### Frontend
- **Code Splitting**: Dynamic imports for heavy components
- **Image Optimization**: Next.js Image component
- **State Management**: Efficient context usage
- **Caching**: React Query for API caching

### Backend
- **Database Indexing**: MongoDB indexes on frequently queried fields
- **Connection Pooling**: MongoDB connection reuse
- **Response Compression**: gzip compression
- **Error Handling**: Graceful degradation

### Blockchain
- **Batch Requests**: Multiple RPC calls in one batch
- **Event Filtering**: Indexed event parameters
- **Gas Optimization**: Efficient contract code

### Indexer
- **Real-time Processing**: Event stream processing
- **GraphQL Optimization**: Query batching and caching
- **Database Indexes**: PostgreSQL indexes on join columns

---

## Deployment Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        subgraph "Frontend Hosting"
            Vercel[Vercel Edge Network]
            CDN[Global CDN]
        end

        subgraph "Backend Hosting"
            CloudRun[GCP Cloud Run]
            LoadBalancer[Load Balancer]
        end

        subgraph "Databases"
            MongoAtlas[MongoDB Atlas]
            EnvioDB[Envio PostgreSQL]
        end

        subgraph "Blockchain RPCs"
            MonadRPC[Monad RPC]
            SepoliaRPC[Sepolia RPC]
        end

        subgraph "External Services"
            OpenAISvc[OpenAI API]
            PinataSvc[Pinata IPFS]
        end

        subgraph "Monitoring"
            Logs[Cloud Logging]
            Metrics[Cloud Monitoring]
        end
    end

    Users[End Users] --> CDN
    CDN --> Vercel

    Vercel --> LoadBalancer
    LoadBalancer --> CloudRun

    CloudRun --> MongoAtlas
    CloudRun --> OpenAISvc
    CloudRun --> PinataSvc
    CloudRun --> MonadRPC
    CloudRun --> SepoliaRPC

    CloudRun --> Logs
    CloudRun --> Metrics

    MonadRPC --> EnvioDB
    SepoliaRPC --> EnvioDB

    Vercel --> EnvioDB

    style Users fill:#e1f5ff
    style CloudRun fill:#ffe1f5
    style MongoAtlas fill:#fff4e1
    style EnvioDB fill:#fff4e1
```

### Environment Variables Management

**Frontend** (.env.local):
```bash
NEXT_PUBLIC_API_URL=https://backend.chainweave.ai/api/v1
NEXT_PUBLIC_PRIVY_APP_ID=clp...
NEXT_PUBLIC_NFT_CONTRACT_MONAD=0x...
NEXT_PUBLIC_NFT_CONTRACT_SEPOLIA=0x...
NEXT_PUBLIC_ENVIO_GRAPHQL_URL=https://indexer.envio.dev/...
```

**Backend** (.env):
```bash
NODE_ENV=production
PORT=8080
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...
PINATA_API_KEY=...
PINATA_SECRET_KEY=...
PRIVATE_KEY=0x...
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/...
```

---

## Scalability Considerations

### Horizontal Scaling
- **Frontend**: Automatic via Vercel edge network
- **Backend**: Cloud Run auto-scaling (0-100 instances)
- **Database**: MongoDB Atlas auto-scaling clusters
- **Indexer**: Envio handles scaling automatically

### Vertical Scaling
- **Backend**: Increase Cloud Run memory/CPU
- **Database**: Upgrade MongoDB Atlas tier
- **Indexer**: Envio enterprise plans

### Performance Targets
- **API Response Time**: < 500ms (p95)
- **AI Generation**: < 10s
- **Blockchain Transaction**: < 30s
- **Indexer Sync Delay**: < 5s

---

## Monitoring and Observability

### Logging
- **Frontend**: Browser console + Vercel logs
- **Backend**: Cloud Logging (structured JSON)
- **Contracts**: Etherscan/Explorer event logs

### Metrics
- **Frontend**: Web Vitals, Core Web Vitals
- **Backend**: Request rate, error rate, latency
- **Blockchain**: Gas usage, transaction success rate

### Alerts
- **Backend down**: Health check failures
- **High error rate**: > 5% errors
- **Slow responses**: p95 latency > 2s

---

## Next Steps

- **[Frontend Documentation](./FRONTEND.md)** - Detailed frontend architecture
- **[Backend Documentation](./BACKEND.md)** - API endpoints and services
- **[Envio Documentation](./ENVIO.md)** - Indexer setup and queries
- **[User Flows](./FLOWS.md)** - Complete user journeys
