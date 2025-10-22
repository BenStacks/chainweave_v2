# ChainWeave AI - Envio Indexer Documentation

## Table of Contents
- [Overview](#overview)
- [Architecture](#architecture)
- [Configuration](#configuration)
- [Event Handlers](#event-handlers)
- [GraphQL Schema](#graphql-schema)
- [Queries](#queries)
- [Setup Guide](#setup-guide)
- [Frontend Integration](#frontend-integration)
- [Monitoring](#monitoring)
- [Troubleshooting](#troubleshooting)

---

## Overview

### What is Envio?

Envio is a modern, high-performance blockchain indexer that provides real-time data indexing for EVM-compatible chains. It processes blockchain events and stores them in a PostgreSQL database, making the data queryable via GraphQL.

### Why We Use Envio

ChainWeave AI uses Envio to:

- **Cross-chain indexing**: Index NFT events from both Ethereum Sepolia (testnet) and Monad Testnet simultaneously
- **Real-time updates**: Get instant updates when NFTs are minted, transferred, or burned
- **Unified data access**: Query NFT data across multiple chains through a single GraphQL API
- **Performance**: Fast queries with built-in caching and optimized database schemas
- **Developer experience**: Type-safe event handlers with auto-generated TypeScript types

### Key Features

- Indexes NFTMinted, Transfer, and NFTBurned events
- Tracks user statistics (total minted, burned, received, sent)
- Platform-wide analytics and statistics
- GraphQL subscriptions for real-time updates
- Cross-chain NFT ownership tracking

---

## Architecture

### System Flow

```mermaid
sequenceDiagram
    participant User
    participant SmartContract
    participant Blockchain
    participant Envio
    participant PostgreSQL
    participant Frontend

    User->>SmartContract: Mint NFT
    SmartContract->>Blockchain: Emit NFTMinted Event
    Blockchain->>Envio: Event Detected
    Envio->>Envio: Process Event Handler
    Envio->>PostgreSQL: Store NFT Entity
    Envio->>PostgreSQL: Update User Stats
    Envio->>PostgreSQL: Update Platform Stats
    Frontend->>Envio: GraphQL Query
    Envio->>PostgreSQL: Fetch Data
    PostgreSQL->>Envio: Return Results
    Envio->>Frontend: NFT Data
```

### Data Flow

1. **Event Emission**: Smart contracts on Sepolia/Monad emit events (NFTMinted, Transfer, NFTBurned)
2. **Event Detection**: Envio monitors specified contracts and detects new events
3. **Event Processing**: TypeScript/JavaScript handlers process events and transform data
4. **Data Storage**: Processed data is stored in PostgreSQL with proper relationships
5. **GraphQL API**: Envio exposes a GraphQL endpoint for querying indexed data
6. **Frontend Queries**: React frontend uses Apollo Client to fetch data in real-time

### Architecture Diagram

```mermaid
graph TB
    subgraph "Blockchain Layer"
        A[Sepolia Testnet<br/>ChainWeaveNFT<br/>0xBc0E...dCE]
        B[Monad Testnet<br/>ChainWeaveNFT<br/>0x8D84...167]
    end

    subgraph "Indexer Layer"
        C[Envio HyperIndexer]
        D[Event Handlers<br/>JavaScript]
        E[Generated Types<br/>TypeScript]
    end

    subgraph "Data Layer"
        F[(PostgreSQL)]
        G[NFT Table]
        H[User Table]
        I[PlatformStats Table]
    end

    subgraph "API Layer"
        J[GraphQL Endpoint]
        K[Subscriptions]
    end

    subgraph "Frontend Layer"
        L[Apollo Client]
        M[React Components]
    end

    A -->|NFTMinted, Transfer, NFTBurned| C
    B -->|NFTMinted, Transfer, NFTBurned| C
    C --> D
    D --> E
    D --> F
    F --> G
    F --> H
    F --> I
    F --> J
    J --> K
    J --> L
    L --> M
```

---

## Configuration

### config.yaml Breakdown

The Envio configuration is defined in `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/envio/config.yaml`:

```yaml
name: chainweave-ai
description: Cross-chain NFT indexer for AI-generated NFTs on Ethereum Sepolia and Monad Testnet

contracts:
  - name: ChainWeaveNFT
    abi_file_path: ./abis/ChainWeaveNFT.json
    handler: ./src/EventHandlers.js
    events:
      - event: NFTMinted(uint256 indexed tokenId, address indexed owner, string tokenURI, uint256 timestamp)
      - event: Transfer(address indexed from, address indexed to, uint256 indexed tokenId)
      - event: NFTBurned(uint256 indexed tokenId, address indexed owner, uint256 timestamp)

networks:
  - id: 11155111  # Ethereum Sepolia
    rpc_config:
      url: https://sepolia.drpc.org
    start_block: 7373000
    contracts:
      - name: ChainWeaveNFT
        address:
          - 0xBc0E4fAdcfD447D084C2EC66D5265d7F714eDdCE

  - id: 10143  # Monad Testnet
    rpc_config:
      url: https://testnet-rpc.monad.xyz
    start_block: 44209159
    contracts:
      - name: ChainWeaveNFT
        address:
          - 0x8D845bAb6cCaE67f0F60453e4e736d48D925f167
```

### Configuration Components

#### 1. Project Metadata
- **name**: `chainweave-ai` - Project identifier
- **description**: Human-readable project description

#### 2. Contract Definition
- **name**: Contract identifier used in event handlers
- **abi_file_path**: Path to contract ABI (contains event signatures)
- **handler**: Path to JavaScript/TypeScript event handler file
- **events**: List of events to index with full Solidity signatures

#### 3. Network Configurations

##### Ethereum Sepolia (testnet)
- **Chain ID**: 11155111
- **RPC URL**: `https://sepolia.drpc.org`
- **Start Block**: 7373000 (deployment block)
- **Contract Address**: `0xBc0E4fAdcfD447D084C2EC66D5265d7F714eDdCE`

##### Monad Testnet
- **Chain ID**: 10143
- **RPC URL**: `https://testnet-rpc.monad.xyz`
- **Start Block**: 44209159 (deployment block)
- **Contract Address**: `0x8D845bAb6cCaE67f0F60453e4e736d48D925f167`

### Event Definitions

#### NFTMinted Event
```solidity
event NFTMinted(
    uint256 indexed tokenId,
    address indexed owner,
    string tokenURI,
    uint256 timestamp
)
```
Emitted when a new NFT is minted.

#### Transfer Event
```solidity
event Transfer(
    address indexed from,
    address indexed to,
    uint256 indexed tokenId
)
```
Standard ERC-721 transfer event.

#### NFTBurned Event
```solidity
event NFTBurned(
    uint256 indexed tokenId,
    address indexed owner,
    uint256 timestamp
)
```
Emitted when an NFT is burned/destroyed.

---

## Event Handlers

Event handlers are TypeScript/JavaScript functions that process blockchain events and update the database. Located at `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/envio/src/EventHandlers.js`.

### Handler Architecture

```mermaid
flowchart TD
    A[Event Detected] --> B{Event Type}
    B -->|NFTMinted| C[NFTMinted Handler]
    B -->|Transfer| D[Transfer Handler]
    B -->|NFTBurned| E[NFTBurned Handler]

    C --> F[Create NFT Entity]
    C --> G[Update/Create User]
    C --> H[Update Platform Stats]

    D --> I[Update NFT Owner]
    D --> J[Update Sender Stats]
    D --> K[Update Receiver Stats]
    D --> L[Update Platform Stats]

    E --> M[Mark NFT as Burned]
    E --> N[Update User Stats]
    E --> O[Update Platform Stats]

    F --> P[(Database)]
    G --> P
    H --> P
    I --> P
    J --> P
    K --> P
    L --> P
    M --> P
    N --> P
    O --> P
```

### 1. NFTMinted Handler

```javascript
ChainWeaveNFT.NFTMinted.handler(async ({ event, context }) => {
  const { tokenId, owner, tokenURI, timestamp } = event.params;
  const { chainId, srcAddress: contractAddress } = event;

  console.log(`📝 NFTMinted: Token #${tokenId} on chain ${chainId} to ${owner}`);

  // Create NFT entity with composite ID
  const nftId = `${chainId}_${contractAddress}_${tokenId}`;

  context.NFT.set({
    id: nftId,
    tokenId: tokenId.toString(),
    owner: owner.toLowerCase(),
    uri: tokenURI,
    chainId,
    contractAddress: contractAddress.toLowerCase(),
    mintedAt: timestamp,
    updatedAt: timestamp,
    burned: false,
    transfers: 0,
  });

  // Update or create User entity
  const userId = owner.toLowerCase();
  const user = await context.User.get(userId);

  if (user) {
    context.User.set({
      ...user,
      totalMinted: user.totalMinted + 1,
      lastActivity: timestamp,
    });
  } else {
    context.User.set({
      id: userId,
      address: owner.toLowerCase(),
      totalMinted: 1,
      totalBurned: 0,
      totalReceived: 0,
      totalSent: 0,
      firstActivity: timestamp,
      lastActivity: timestamp,
    });
  }

  // Update platform statistics per chain
  const statsId = `stats_${chainId}`;
  const stats = await context.PlatformStats.get(statsId);

  if (stats) {
    context.PlatformStats.set({
      ...stats,
      totalMinted: stats.totalMinted + 1,
      totalUsers: user ? stats.totalUsers : stats.totalUsers + 1,
      lastUpdated: timestamp,
    });
  } else {
    context.PlatformStats.set({
      id: statsId,
      totalMinted: 1,
      totalBurned: 0,
      totalUsers: 1,
      totalTransfers: 0,
      lastUpdated: timestamp,
      chainId,
    });
  }
});
```

**Key Operations:**
- Creates unique NFT ID: `{chainId}_{contractAddress}_{tokenId}`
- Stores NFT metadata (owner, URI, chain, timestamps)
- Creates or updates user statistics
- Updates platform-wide statistics per chain
- Handles new user registration automatically

### 2. Transfer Handler

```javascript
ChainWeaveNFT.Transfer.handler(async ({ event, context }) => {
  const { from, to, tokenId } = event.params;
  const { chainId, srcAddress: contractAddress, block } = event;

  // Skip minting events (handled by NFTMinted)
  if (from === "0x0000000000000000000000000000000000000000") {
    return;
  }

  // Skip burning events (handled by NFTBurned)
  if (to === "0x0000000000000000000000000000000000000000") {
    return;
  }

  console.log(`🔄 Transfer: Token #${tokenId} on chain ${chainId} from ${from} to ${to}`);

  // Update NFT owner
  const nftId = `${chainId}_${contractAddress}_${tokenId}`;
  const nft = await context.NFT.get(nftId);

  if (nft) {
    context.NFT.set({
      ...nft,
      owner: to.toLowerCase(),
      updatedAt: BigInt(block.timestamp),
      transfers: nft.transfers + 1,
    });
  }

  // Update sender statistics
  const senderId = from.toLowerCase();
  const sender = await context.User.get(senderId);

  if (sender) {
    context.User.set({
      ...sender,
      totalSent: sender.totalSent + 1,
      lastActivity: BigInt(block.timestamp),
    });
  }

  // Update receiver statistics
  const receiverId = to.toLowerCase();
  const receiver = await context.User.get(receiverId);

  if (receiver) {
    context.User.set({
      ...receiver,
      totalReceived: receiver.totalReceived + 1,
      lastActivity: BigInt(block.timestamp),
    });
  } else {
    // Create new user if receiving their first NFT
    context.User.set({
      id: receiverId,
      address: to.toLowerCase(),
      totalMinted: 0,
      totalBurned: 0,
      totalReceived: 1,
      totalSent: 0,
      firstActivity: BigInt(block.timestamp),
      lastActivity: BigInt(block.timestamp),
    });
  }

  // Update platform statistics
  const statsId = `stats_${chainId}`;
  const stats = await context.PlatformStats.get(statsId);

  if (stats) {
    context.PlatformStats.set({
      ...stats,
      totalTransfers: stats.totalTransfers + 1,
      lastUpdated: BigInt(block.timestamp),
    });
  }
});
```

**Key Operations:**
- Skips mint (from address 0x0) and burn (to address 0x0) transfers
- Updates NFT ownership
- Increments transfer counter on NFT
- Updates sender and receiver statistics
- Creates receiver user if they don't exist
- Updates platform transfer statistics

### 3. NFTBurned Handler

```javascript
ChainWeaveNFT.NFTBurned.handler(async ({ event, context }) => {
  const { tokenId, owner, timestamp } = event.params;
  const { chainId, srcAddress: contractAddress } = event;

  console.log(`🔥 NFTBurned: Token #${tokenId} on chain ${chainId} by ${owner}`);

  // Mark NFT as burned (soft delete)
  const nftId = `${chainId}_${contractAddress}_${tokenId}`;
  const nft = await context.NFT.get(nftId);

  if (nft) {
    context.NFT.set({
      ...nft,
      burned: true,
      updatedAt: timestamp,
    });
  }

  // Update user burn statistics
  const userId = owner.toLowerCase();
  const user = await context.User.get(userId);

  if (user) {
    context.User.set({
      ...user,
      totalBurned: user.totalBurned + 1,
      lastActivity: timestamp,
    });
  }

  // Update platform statistics
  const statsId = `stats_${chainId}`;
  const stats = await context.PlatformStats.get(statsId);

  if (stats) {
    context.PlatformStats.set({
      ...stats,
      totalBurned: stats.totalBurned + 1,
      lastUpdated: timestamp,
    });
  }
});
```

**Key Operations:**
- Soft deletes NFT by setting `burned: true`
- Keeps NFT in database for historical records
- Updates user burn statistics
- Updates platform burn statistics

### Context API

Event handlers receive a `context` object with entity operations:

```typescript
// Get entity by ID
const user = await context.User.get(userId);

// Set/update entity
context.User.set({
  id: userId,
  address: walletAddress,
  totalMinted: 5,
  // ... other fields
});

// Delete entity
context.User.deleteUnsafe(userId);
```

---

## GraphQL Schema

The database schema is defined in `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/envio/schema.graphql`:

```graphql
type NFT {
  id: ID!
  tokenId: String!
  owner: String!
  uri: String!
  chainId: Int!
  contractAddress: String!
  mintedAt: BigInt!
  updatedAt: BigInt!
  burned: Boolean!
  transfers: Int!
}

type User {
  id: ID!
  address: String!
  totalMinted: Int!
  totalBurned: Int!
  totalReceived: Int!
  totalSent: Int!
  firstActivity: BigInt!
  lastActivity: BigInt!
}

type PlatformStats {
  id: ID!
  totalMinted: Int!
  totalBurned: Int!
  totalUsers: Int!
  totalTransfers: Int!
  lastUpdated: BigInt!
  chainId: Int!
}
```

### Entity Descriptions

#### NFT Entity
Represents individual NFT tokens across all chains.

| Field | Type | Description |
|-------|------|-------------|
| `id` | ID | Composite: `{chainId}_{contractAddress}_{tokenId}` |
| `tokenId` | String | Token ID from contract |
| `owner` | String | Current owner address (lowercase) |
| `uri` | String | Token URI/metadata URL |
| `chainId` | Int | Chain ID (11155111 or 10143) |
| `contractAddress` | String | Contract address (lowercase) |
| `mintedAt` | BigInt | Unix timestamp of mint |
| `updatedAt` | BigInt | Unix timestamp of last update |
| `burned` | Boolean | Whether NFT is burned |
| `transfers` | Int | Number of times transferred |

#### User Entity
Represents wallet addresses and their NFT activity.

| Field | Type | Description |
|-------|------|-------------|
| `id` | ID | User wallet address (lowercase) |
| `address` | String | Wallet address (lowercase) |
| `totalMinted` | Int | Total NFTs minted by user |
| `totalBurned` | Int | Total NFTs burned by user |
| `totalReceived` | Int | Total NFTs received via transfer |
| `totalSent` | Int | Total NFTs sent via transfer |
| `firstActivity` | BigInt | Unix timestamp of first activity |
| `lastActivity` | BigInt | Unix timestamp of last activity |

#### PlatformStats Entity
Platform-wide statistics per chain.

| Field | Type | Description |
|-------|------|-------------|
| `id` | ID | Format: `stats_{chainId}` |
| `totalMinted` | Int | Total NFTs minted on chain |
| `totalBurned` | Int | Total NFTs burned on chain |
| `totalUsers` | Int | Total unique users on chain |
| `totalTransfers` | Int | Total transfer events on chain |
| `lastUpdated` | BigInt | Unix timestamp of last update |
| `chainId` | Int | Chain ID |

### Generated TypeScript Types

Envio auto-generates TypeScript types at `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/envio/generated/src/db/Entities.gen.ts`:

```typescript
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
  readonly uri: string;
};

export type User_t = {
  readonly address: string;
  readonly firstActivity: bigint;
  readonly id: id;
  readonly lastActivity: bigint;
  readonly totalBurned: number;
  readonly totalMinted: number;
  readonly totalReceived: number;
  readonly totalSent: number;
};

export type PlatformStats_t = {
  readonly chainId: number;
  readonly id: id;
  readonly lastUpdated: bigint;
  readonly totalBurned: number;
  readonly totalMinted: number;
  readonly totalTransfers: number;
  readonly totalUsers: number;
};
```

---

## Queries

### Common GraphQL Queries

Located at `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/frontend/src/graphql/queries.ts`:

#### 1. Get User's NFTs

```graphql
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
```

**Usage:**
```typescript
import { useQuery } from '@apollo/client';
import { GET_USER_NFTS } from '@/graphql/queries';

const { data, loading, error } = useQuery(GET_USER_NFTS, {
  variables: {
    owner: '0x1234...'.toLowerCase(),
    limit: 20,
    offset: 0
  }
});
```

#### 2. Get Recent Mints

```graphql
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
```

**Usage:**
```typescript
const { data } = useQuery(GET_RECENT_MINTS, {
  variables: { limit: 10 }
});
```

#### 3. Get NFT by ID

```graphql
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
```

**Usage:**
```typescript
const { data } = useQuery(GET_NFT_BY_ID, {
  variables: {
    tokenId: "123",
    chainId: 11155111
  }
});
```

#### 4. Filter by Chain

```graphql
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
```

**Usage:**
```typescript
// Get Sepolia NFTs
const { data } = useQuery(GET_NFTS_BY_CHAIN, {
  variables: { chainId: 11155111, limit: 50 }
});

// Get Monad NFTs
const { data: monadData } = useQuery(GET_NFTS_BY_CHAIN, {
  variables: { chainId: 10143, limit: 50 }
});
```

#### 5. Get User Statistics

```graphql
query GetUserStats($address: String!) {
  users(where: { address: { _eq: $address } }) {
    id
    address
    totalMinted
    totalBurned
    totalReceived
    totalSent
    firstActivity
    lastActivity
  }
}
```

#### 6. Get Platform Statistics

```graphql
query GetPlatformStats {
  platformStats {
    id
    totalMinted
    totalBurned
    totalUsers
    totalTransfers
    lastUpdated
    chainId
  }
}
```

**Usage:**
```typescript
const { data } = useQuery(GET_PLATFORM_STATS);

// Access stats per chain
const sepoliaStats = data?.platformStats?.find(s => s.chainId === 11155111);
const monadStats = data?.platformStats?.find(s => s.chainId === 10143);
```

#### 7. Get All NFTs (Gallery)

```graphql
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
```

**Usage:**
```typescript
const { data, fetchMore } = useQuery(GET_ALL_NFTS, {
  variables: {
    limit: 20,
    offset: 0,
    orderBy: [{ mintedAt: 'desc' }]
  }
});

// Pagination
const loadMore = () => {
  fetchMore({
    variables: { offset: data.nfts.length }
  });
};
```

### GraphQL Subscriptions

Real-time updates using WebSocket subscriptions:

#### Subscribe to New Mints

```graphql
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
```

**Usage:**
```typescript
import { useSubscription } from '@apollo/client';
import { SUBSCRIBE_NEW_MINTS } from '@/graphql/queries';

const { data, loading } = useSubscription(SUBSCRIBE_NEW_MINTS);

useEffect(() => {
  if (data?.nfts) {
    console.log('New NFT minted:', data.nfts[0]);
  }
}, [data]);
```

#### Subscribe to User's NFTs

```graphql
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
```

### Query Operators

Envio supports Hasura-style query operators:

| Operator | Description | Example |
|----------|-------------|---------|
| `_eq` | Equal to | `{ chainId: { _eq: 11155111 } }` |
| `_neq` | Not equal to | `{ burned: { _neq: true } }` |
| `_gt` | Greater than | `{ mintedAt: { _gt: 1640000000 } }` |
| `_gte` | Greater than or equal | `{ tokenId: { _gte: "100" } }` |
| `_lt` | Less than | `{ transfers: { _lt: 5 } }` |
| `_lte` | Less than or equal | `{ transfers: { _lte: 10 } }` |
| `_in` | In array | `{ chainId: { _in: [11155111, 10143] } }` |
| `_nin` | Not in array | `{ owner: { _nin: ["0x..."] } }` |
| `_like` | Like (case-sensitive) | `{ owner: { _like: "0x1234%" } }` |
| `_ilike` | Like (case-insensitive) | `{ owner: { _ilike: "%abc%" } }` |

---

## Setup Guide

### Prerequisites

- Node.js v18+ and npm
- PostgreSQL database (local or hosted)
- Envio CLI

### Step-by-Step Installation

#### 1. Install Envio CLI

```bash
# Install globally
npm install -g envio

# Or use npx
npx envio@latest
```

#### 2. Navigate to Envio Directory

```bash
cd /Users/apple/Desktop/Hackathons/metahack/chainweave-ai/envio
```

#### 3. Install Dependencies

```bash
npm install
```

#### 4. Configuration

Ensure `config.yaml` is properly configured (see [Configuration](#configuration) section).

#### 5. Run Codegen

Generate TypeScript types from your schema and config:

```bash
envio codegen
```

This generates:
- `/generated/src/Types.gen.ts` - Event and handler types
- `/generated/src/db/Entities.gen.ts` - Database entity types
- Other helper files in `/generated/`

#### 6. Set Up Database

Create a PostgreSQL database:

```bash
# Using Docker
docker run -d \
  --name chainweave-postgres \
  -e POSTGRES_DB=chainweave_indexer \
  -e POSTGRES_USER=envio \
  -e POSTGRES_PASSWORD=envio \
  -p 5432:5432 \
  postgres:15

# Or use hosted PostgreSQL (Neon, Supabase, AWS RDS, etc.)
```

Set database URL in environment:

```bash
export DATABASE_URL="postgresql://envio:envio@localhost:5432/chainweave_indexer"
```

#### 7. Run Database Migration

```bash
envio migrate
```

This creates all necessary tables based on your GraphQL schema.

#### 8. Start the Indexer

```bash
# Development mode (with hot reload)
envio dev

# Production mode
envio start
```

#### 9. Verify Indexer is Running

The indexer should:
- Connect to both Sepolia and Monad RPCs
- Start syncing from the configured `start_block`
- Process events and update the database
- Expose GraphQL endpoint (default: `http://localhost:8080/v1/graphql`)

### Alternative: Docker Setup

Create `docker-compose.yml` in the envio directory:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: chainweave_indexer
      POSTGRES_USER: envio
      POSTGRES_PASSWORD: envio
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  envio:
    image: envio/hyperindex:latest
    depends_on:
      - postgres
    environment:
      DATABASE_URL: postgresql://envio:envio@postgres:5432/chainweave_indexer
    volumes:
      - ./config.yaml:/app/config.yaml
      - ./src:/app/src
      - ./abis:/app/abis
    ports:
      - "8080:8080"
    command: envio start

volumes:
  postgres_data:
```

Run with Docker:

```bash
docker-compose up -d
```

### Testing

#### Test Event Handlers

```bash
# Run tests
npm test

# Or use Envio test command
envio test
```

Create test file at `test/handlers.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { MockDb } from '../generated/src/TestHelpers_MockDb.gen';

describe('NFTMinted Handler', () => {
  it('should create NFT entity', async () => {
    const mockDb = new MockDb();

    // Mock event
    const event = {
      params: {
        tokenId: 1n,
        owner: '0x1234567890123456789012345678901234567890',
        tokenURI: 'ipfs://...',
        timestamp: 1640000000n
      },
      chainId: 11155111,
      srcAddress: '0xBc0E4fAdcfD447D084C2EC66D5265d7F714eDdCE',
    };

    // Process handler
    // await NFTMintedHandler(event, mockDb);

    // Verify NFT was created
    const nft = await mockDb.NFT.get('11155111_0xbc0e4fadcfd447d084c2ec66d5265d7f714eddce_1');
    expect(nft).toBeDefined();
    expect(nft.owner).toBe('0x1234567890123456789012345678901234567890');
  });
});
```

---

## Frontend Integration

### Apollo Client Setup

Located at `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/frontend/src/config/apollo.ts`:

```typescript
import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

const ENVIO_GRAPHQL_ENDPOINT =
  process.env.NEXT_PUBLIC_ENVIO_GRAPHQL_ENDPOINT ||
  "http://localhost:8080/v1/graphql";

const httpLink = new HttpLink({
  uri: ENVIO_GRAPHQL_ENDPOINT,
});

export const apolloClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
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
  },
});
```

### React Component Example

```typescript
import { useQuery } from '@apollo/client';
import { GET_USER_NFTS } from '@/graphql/queries';

export function UserNFTGallery({ userAddress }: { userAddress: string }) {
  const { data, loading, error, fetchMore } = useQuery(GET_USER_NFTS, {
    variables: {
      owner: userAddress.toLowerCase(),
      limit: 20,
      offset: 0
    }
  });

  if (loading) return <div>Loading NFTs...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div className="grid grid-cols-3 gap-4">
      {data.nfts.map(nft => (
        <NFTCard
          key={nft.id}
          tokenId={nft.tokenId}
          uri={nft.uri}
          chainId={nft.chainId}
          mintedAt={nft.mintedAt}
        />
      ))}

      <button onClick={() => {
        fetchMore({
          variables: { offset: data.nfts.length }
        });
      }}>
        Load More
      </button>
    </div>
  );
}
```

### Real-time Updates with Subscriptions

```typescript
import { useSubscription } from '@apollo/client';
import { SUBSCRIBE_NEW_MINTS } from '@/graphql/queries';

export function RecentMintsStream() {
  const { data, loading } = useSubscription(SUBSCRIBE_NEW_MINTS);

  return (
    <div className="activity-feed">
      <h3>Recent Mints</h3>
      {loading && <div>Connecting to live feed...</div>}

      {data?.nfts?.map(nft => (
        <div key={nft.id} className="activity-item">
          <span>Token #{nft.tokenId} minted on {getChainName(nft.chainId)}</span>
          <span>{formatTimestamp(nft.mintedAt)}</span>
        </div>
      ))}
    </div>
  );
}
```

### Environment Variables

Add to `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/frontend/.env.local`:

```env
# Envio GraphQL endpoint
NEXT_PUBLIC_ENVIO_GRAPHQL_ENDPOINT=http://localhost:8080/v1/graphql

# Or hosted endpoint
# NEXT_PUBLIC_ENVIO_GRAPHQL_ENDPOINT=https://indexer.bigdevenergy.link/chainweave-ai/v1/graphql
```

### Provider Setup

Wrap your app with Apollo Provider:

```typescript
import { ApolloProvider } from '@apollo/client';
import { apolloClient } from '@/config/apollo';

export function Providers({ children }) {
  return (
    <ApolloProvider client={apolloClient}>
      {children}
    </ApolloProvider>
  );
}
```

---

## Monitoring

### Logs and Debugging

#### View Indexer Logs

```bash
# If running locally
envio dev

# Docker logs
docker-compose logs -f envio

# Filter for specific events
docker-compose logs envio | grep "NFTMinted"
```

#### Log Output Example

```
📝 NFTMinted: Token #123 on chain 11155111 to 0x1234...
🔄 Transfer: Token #456 on chain 10143 from 0xabcd... to 0xef01...
🔥 NFTBurned: Token #789 on chain 11155111 by 0x5678...
```

### Health Check

Query the GraphQL endpoint:

```graphql
query HealthCheck {
  _metadata {
    lastProcessedBlock
    chainId
    syncStatus
  }
}
```

### Database Monitoring

Connect to PostgreSQL:

```bash
psql postgresql://envio:envio@localhost:5432/chainweave_indexer
```

Check table counts:

```sql
-- Total NFTs indexed
SELECT COUNT(*) FROM nft;

-- NFTs per chain
SELECT chain_id, COUNT(*) FROM nft GROUP BY chain_id;

-- Total users
SELECT COUNT(*) FROM user;

-- Platform stats
SELECT * FROM platform_stats;

-- Recent mints
SELECT token_id, owner, chain_id, minted_at
FROM nft
ORDER BY minted_at DESC
LIMIT 10;
```

### Performance Metrics

Monitor indexer performance:

```bash
# Check sync status
curl http://localhost:8080/health

# Query metrics endpoint (if enabled)
curl http://localhost:8080/metrics
```

### Grafana Dashboard (Optional)

Set up monitoring with Prometheus + Grafana:

1. Enable metrics in Envio config
2. Set up Prometheus to scrape metrics
3. Create Grafana dashboard to visualize:
   - Events processed per second
   - Blocks synced
   - Database query performance
   - Error rates

---

## Troubleshooting

### Common Issues

#### 1. Indexer Not Syncing

**Problem**: Indexer starts but doesn't process events.

**Solutions**:
```bash
# Check RPC connection
curl -X POST https://sepolia.drpc.org \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'

# Verify start block
# Make sure start_block is before contract deployment

# Check database connection
psql $DATABASE_URL -c "SELECT 1"

# Restart with clean state
envio reset
envio dev
```

#### 2. Missing Events

**Problem**: Some events are not indexed.

**Solutions**:
- Verify event signature in `config.yaml` matches contract
- Check if events are actually emitted (use Etherscan)
- Ensure `start_block` is correct
- Check handler logic for early returns or errors

```bash
# Re-sync from specific block
envio start --from-block 7373000
```

#### 3. GraphQL Query Errors

**Problem**: Queries return errors or empty results.

**Solutions**:
```bash
# Check GraphQL schema
curl http://localhost:8080/v1/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ __schema { types { name } } }"}'

# Verify entity names match schema
# Use lowercase for address comparisons
# Check that burned NFTs are filtered if needed
```

#### 4. Database Connection Issues

**Problem**: Cannot connect to PostgreSQL.

**Solutions**:
```bash
# Verify PostgreSQL is running
docker ps | grep postgres

# Check database exists
psql $DATABASE_URL -c "\l"

# Reset database
envio reset --confirm
envio migrate
```

#### 5. Type Errors in Handlers

**Problem**: TypeScript errors in event handlers.

**Solutions**:
```bash
# Regenerate types
envio codegen

# Check handler imports
# Ensure BigInt conversions: BigInt(value) or value
# Lowercase all addresses: address.toLowerCase()
```

#### 6. Slow Query Performance

**Problem**: GraphQL queries are slow.

**Solutions**:
```sql
-- Add indexes to frequently queried fields
CREATE INDEX idx_nft_owner ON nft(owner);
CREATE INDEX idx_nft_chain_id ON nft(chain_id);
CREATE INDEX idx_nft_minted_at ON nft(minted_at DESC);

-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM nft WHERE owner = '0x...' LIMIT 20;
```

#### 7. Out of Sync Chains

**Problem**: One chain syncs but other doesn't.

**Solutions**:
- Check RPC endpoint for failing chain
- Verify contract address is correct
- Check start block for that chain
- Review logs for chain-specific errors

```bash
# Test Monad RPC
curl -X POST https://testnet-rpc.monad.xyz \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'
```

#### 8. Memory Issues

**Problem**: Indexer crashes with out-of-memory errors.

**Solutions**:
```bash
# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=4096" envio start

# Process in smaller batches
# Reduce batch_size in config if available
```

### Debug Mode

Enable verbose logging:

```bash
# Set log level
export LOG_LEVEL=debug
envio dev

# Or in config.yaml
# log_level: debug
```

### Getting Help

- **Envio Documentation**: https://docs.envio.dev
- **Discord**: Join Envio Discord for community support
- **GitHub Issues**: Report bugs at Envio's GitHub repo
- **Project Logs**: Check `/envio/logs/` directory

### Reset and Re-index

If all else fails, reset and re-index from scratch:

```bash
# CAUTION: This deletes all indexed data
envio reset --confirm

# Re-run migrations
envio migrate

# Start fresh sync
envio dev
```

---

## Best Practices

### 1. Handler Design

- **Keep handlers idempotent**: Handlers may be called multiple times for the same event
- **Use composite IDs**: Combine chainId, contract, and tokenId for unique NFT IDs
- **Lowercase addresses**: Always store addresses in lowercase for consistent queries
- **Handle edge cases**: Check for null/undefined before accessing properties

### 2. Database Design

- **Add indexes**: Index frequently queried fields (owner, chainId, mintedAt)
- **Soft deletes**: Use `burned` flag instead of deleting NFT records
- **Timestamps**: Store Unix timestamps as BigInt for precision

### 3. GraphQL Queries

- **Use pagination**: Always limit results with `limit` and `offset`
- **Filter burned NFTs**: Add `{ burned: { _eq: false } }` unless showing history
- **Order results**: Specify `order_by` for consistent ordering
- **Use subscriptions wisely**: Don't subscribe to large datasets

### 4. Frontend Integration

- **Cache management**: Configure Apollo cache policies appropriately
- **Error handling**: Always handle loading and error states
- **Pagination**: Implement infinite scroll or load more buttons
- **Real-time updates**: Use subscriptions for live data feeds

### 5. Monitoring

- **Set up alerts**: Monitor indexer uptime and sync status
- **Log analysis**: Regularly review logs for errors or warnings
- **Performance metrics**: Track query performance and optimize slow queries
- **Regular backups**: Backup PostgreSQL database regularly

---

## Production Deployment

### Hosted Envio

Deploy to Envio's hosted infrastructure:

```bash
# Login to Envio
envio login

# Deploy indexer
envio deploy

# Get hosted endpoint
envio status
```

### Self-Hosted

Deploy on your own infrastructure:

1. **Set up PostgreSQL** (AWS RDS, Google Cloud SQL, etc.)
2. **Deploy indexer** (Docker, Kubernetes, VPS)
3. **Configure environment variables**
4. **Set up monitoring** (Datadog, New Relic, etc.)
5. **Enable HTTPS** for GraphQL endpoint
6. **Configure CORS** for frontend access

### Environment Variables (Production)

```env
DATABASE_URL=postgresql://user:pass@host:5432/db
SEPOLIA_RPC_URL=https://sepolia.drpc.org
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
LOG_LEVEL=info
GRAPHQL_PORT=8080
ENABLE_SUBSCRIPTIONS=true
```

### Security

- Restrict database access to indexer only
- Use read-only database credentials for GraphQL queries
- Enable rate limiting on GraphQL endpoint
- Use HTTPS in production
- Regularly update Envio version

---

## Additional Resources

- **Envio Documentation**: https://docs.envio.dev
- **GraphQL Documentation**: https://graphql.org/learn/
- **Apollo Client**: https://www.apollographql.com/docs/react/
- **ChainWeave Smart Contracts**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/contracts/`
- **Frontend Code**: `/Users/apple/Desktop/Hackathons/metahack/chainweave-ai/frontend/`

---

## Conclusion

Envio provides ChainWeave AI with a powerful, scalable indexing solution for cross-chain NFT data. By following this documentation, you can:

- Understand how Envio indexes blockchain events
- Configure and deploy the indexer
- Query indexed data efficiently
- Integrate with the frontend
- Monitor and troubleshoot issues
- Optimize for production

For questions or issues, refer to the [Troubleshooting](#troubleshooting) section or reach out to the development team.
