# ChainWeave AI 🎨⛓️

> **AI-Powered Cross-Chain NFT Platform** - Built for MetaMask x Monad x Envio Hackathon

ChainWeave AI is a revolutionary Web3 platform that combines artificial intelligence with cross-chain NFT technology, featuring gasless minting via MetaMask Delegation, real-time blockchain indexing with Envio, and seamless deployment on Monad Testnet.

![ChainWeave AI Banner](resources/chainweave.png)

## 🌟 Key Features

### 🎨 AI-Powered NFT Generation
- **Multiple AI Models**: Integration with OpenAI DALL-E and Google Gemini
- **Custom Styles**: Realistic, Anime, Digital Art, Painting, Sketch, and 3D Render
- **Real-time Preview**: Instant generation with live progress tracking
- **IPFS Storage**: Decentralized metadata and image storage via Pinata

### ⚡ Gasless Minting with MetaMask Delegation (ERC-7710)
- **Zero Gas Fees**: Mint NFTs without paying gas using MetaMask Delegation
- **Smart Account Integration**: Privy-powered smart accounts with ERC-4337
- **On-Chain Verification**: Real transaction hashes and blockchain explorer links
- **Seamless UX**: One-click minting with wallet signature

### 🔗 Cross-Chain Support
- **Monad Testnet** (Primary) - Chain ID: 10143
- **Ethereum Sepolia** - Chain ID: 11155111
- **Multi-chain Architecture**: Ready for additional EVM chains

### 📊 Real-Time Indexing with Envio
- **Event Tracking**: Monitor NFT mints, transfers, and metadata updates
- **GraphQL API**: Query blockchain data efficiently
- **TypeScript Support**: Type-safe event handlers
- **Auto-sync**: Real-time synchronization with smart contracts

## 📚 Documentation

Comprehensive documentation is available in the [`docs/`](./docs) folder:

- **[Architecture Overview](./docs/ARCHITECTURE.md)** - System design and component interaction
- **[Frontend Guide](./docs/FRONTEND.md)** - Next.js app structure and components
- **[Backend API](./docs/BACKEND.md)** - Express API endpoints and services
- **[Envio Indexer](./docs/ENVIO.md)** - Event indexing and GraphQL setup
- **[User Flows](./docs/FLOWS.md)** - Complete user journey with sequence diagrams
- **[Smart Contracts](./docs/CONTRACTS.md)** - Solidity contracts and deployment

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn
- MetaMask wallet
- MongoDB instance
- API keys: OpenAI/Gemini, Pinata

### 1. Clone Repository
```bash
git clone https://github.com/TheSoftNode/chainweave-ai.git
cd chainweave-ai
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

**Backend Environment Variables:**
```env
# Database
MONGODB_URI=mongodb://localhost:27017/chainweave

# AI Services
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...

# IPFS
PINATA_API_KEY=...
PINATA_SECRET_KEY=...

# Blockchain
PRIVATE_KEY=0x...
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/...

# Server
PORT=3001
NODE_ENV=development
JWT_SECRET=your-secret-key
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.local.example .env.local
# Edit .env.local with your configuration
npm run dev
```

**Frontend Environment Variables:**
```env
# API
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1

# Privy (for smart accounts)
NEXT_PUBLIC_PRIVY_APP_ID=...

# Contract Addresses
NEXT_PUBLIC_NFT_CONTRACT_MONAD=0x...
NEXT_PUBLIC_NFT_CONTRACT_SEPOLIA=0x...

# Chain Config
NEXT_PUBLIC_DEFAULT_CHAIN_ID=10143
```

### 4. Envio Indexer Setup
```bash
cd envio
npm install
npm run codegen
npm run dev
```

**Envio Configuration:**
See [docs/ENVIO.md](./docs/ENVIO.md) for detailed setup instructions.

### 5. Smart Contracts Deployment
```bash
cd contracts
npm install
npx hardhat compile

# Deploy to Monad Testnet
npx hardhat run scripts/deploy.js --network monad

# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia
```

## 🏗️ Architecture Overview

```mermaid
graph TB
    subgraph "Frontend - Next.js 14"
        UI[User Interface]
        WC[Wallet Connector]
        SA[Smart Account Provider]
        API[API Service Layer]
    end

    subgraph "Backend - Express + TypeScript"
        REST[REST API]
        AI[AI Service]
        IPFS[IPFS Service]
        BC[Blockchain Service]
        DB[(MongoDB)]
    end

    subgraph "Blockchain Layer"
        MC[Monad Contract]
        SC[Sepolia Contract]
        MM[MetaMask Delegation]
    end

    subgraph "Indexer - Envio"
        EV[Event Listener]
        GQL[GraphQL API]
        PG[(PostgreSQL)]
    end

    UI --> WC
    WC --> SA
    SA --> MM
    UI --> API
    API --> REST

    REST --> AI
    REST --> IPFS
    REST --> BC
    REST --> DB

    BC --> MC
    BC --> SC
    SA --> MC
    SA --> SC

    MC --> EV
    SC --> EV
    EV --> PG
    GQL --> PG
    API --> GQL

    style UI fill:#e1f5ff
    style REST fill:#ffe1f5
    style MC fill:#f5ffe1
    style EV fill:#ffe1e1
```

## 🎯 User Flows

### NFT Creation Flow (Gasless)

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant MetaMask
    participant SmartAccount
    participant Backend
    participant AI as AI Service
    participant IPFS
    participant Monad as Monad Testnet
    participant Envio

    User->>Frontend: Enter prompt & settings
    Frontend->>Backend: POST /api/v1/generate
    Backend->>AI: Generate image
    AI-->>Backend: Image URL
    Backend->>IPFS: Upload image & metadata
    IPFS-->>Backend: IPFS hash & tokenURI
    Backend-->>Frontend: Generated artwork

    User->>Frontend: Click "Mint NFT" (gasless)
    Frontend->>MetaMask: Request delegation signature
    MetaMask-->>Frontend: Signed delegation
    Frontend->>SmartAccount: Prepare mint transaction
    SmartAccount->>Monad: Execute gasless mint
    Monad-->>SmartAccount: Transaction hash
    SmartAccount-->>Frontend: Minting success

    Monad->>Envio: Emit NFTMinted event
    Envio->>Envio: Process & index event
    Frontend->>Envio: Query NFT data (GraphQL)
    Envio-->>Frontend: NFT metadata
    Frontend-->>User: Show transaction & NFT
```

### Traditional Backend Minting Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant DB as MongoDB
    participant Monad

    User->>Frontend: Create NFT request
    Frontend->>Backend: POST /api/v1/requests
    Backend->>DB: Create NFT request (status: pending)
    DB-->>Backend: Request ID
    Backend-->>Frontend: Request created

    Note over Backend,Monad: Backend processing (manual trigger)
    Backend->>Backend: Process pending requests
    Backend->>Monad: Send mint transaction
    Monad-->>Backend: Transaction hash
    Backend->>DB: Update status to "completed"

    Frontend->>Backend: Poll for status
    Backend->>DB: Query request
    DB-->>Backend: Request data
    Backend-->>Frontend: Transaction hash
    Frontend-->>User: Display transaction
```

## 📊 Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Radix UI
- **Web3**: Ethers.js v6, Privy (Smart Accounts)
- **State**: React Context + Hooks
- **Animation**: Framer Motion

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB + Mongoose
- **AI**: OpenAI API, Google Gemini
- **Storage**: Pinata IPFS
- **Blockchain**: Ethers.js v6

### Smart Contracts
- **Language**: Solidity 0.8.20+
- **Framework**: Hardhat
- **Standards**: ERC-721, ERC-7710 (Delegation)
- **Testing**: Hardhat Test, Chai

### Indexer
- **Platform**: Envio
- **Language**: TypeScript/ReScript
- **Database**: PostgreSQL
- **API**: GraphQL (Hasura)

## 🔑 Key Components

### MetaMask Delegation Integration
ChainWeave AI leverages **ERC-7710** for gasless transactions:
- Users sign delegation permissions once
- Smart account executes transactions on their behalf
- No gas fees required from users
- Fully on-chain with verifiable transaction hashes

**Implementation**: See [useSmartAccount.v2.ts](frontend/src/hooks/useSmartAccount.v2.ts)

### Envio Real-Time Indexing
Monitors on-chain events for instant UI updates:
- NFT minting events
- Transfer events
- Metadata updates
- Cross-chain synchronization

**Configuration**: See [envio/config.yaml](envio/config.yaml)

### AI Generation Pipeline
Multi-model support with fallback:
1. User prompt → Backend
2. Gemini/OpenAI generation
3. IPFS upload (optional)
4. Return image URL + metadata
5. Frontend preview

**Service**: See [backend/src/services/AIService.ts](backend/src/services/AIService.ts)

## 📁 Project Structure

```
chainweave-ai/
├── frontend/           # Next.js frontend application
│   ├── app/           # Next.js app router pages
│   ├── components/    # React components
│   ├── src/
│   │   ├── hooks/    # Custom React hooks
│   │   └── providers/ # Context providers
│   ├── services/     # API service layer
│   └── constants/    # Configuration constants
│
├── backend/           # Express backend API
│   ├── src/
│   │   ├── controllers/  # Route handlers
│   │   ├── services/     # Business logic
│   │   ├── models/       # MongoDB models
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Express middleware
│   │   └── types/        # TypeScript types
│   └── tests/        # Backend tests
│
├── contracts/         # Smart contracts
│   ├── contracts/    # Solidity files
│   ├── scripts/      # Deployment scripts
│   └── test/         # Contract tests
│
├── envio/            # Envio indexer
│   ├── config.yaml   # Indexer configuration
│   ├── src/          # Event handlers
│   └── generated/    # Auto-generated types
│
└── docs/             # Documentation
    ├── ARCHITECTURE.md
    ├── FRONTEND.md
    ├── BACKEND.md
    ├── ENVIO.md
    ├── FLOWS.md
    └── CONTRACTS.md
```

## 🎬 Demo Video Features

### What Works (For Demo):
✅ **Wallet Connection** - MetaMask with EIP-6963
✅ **AI Image Generation** - Gemini + OpenAI with multiple styles
✅ **Gasless Minting** - MetaMask Delegation (ERC-7710) with real on-chain transactions
✅ **Transaction Verification** - Explorer links for Monad and Sepolia
✅ **NFT Collection** - View minted NFTs with metadata
✅ **Real-time Updates** - Envio indexer syncs blockchain events
✅ **Multi-chain Support** - Monad Testnet and Ethereum Sepolia

### Demo Flow:
1. **Connect Wallet** → Show smart account setup
2. **Generate NFT** → Enter prompt, select style, generate image
3. **Enable Gasless** → Toggle gasless minting (default ON)
4. **Mint NFT** → One signature, zero gas fees
5. **Verify On-Chain** → Click transaction hash → Open explorer
6. **View Collection** → Browse minted NFTs with metadata

## 🔧 Configuration

### Supported Networks

| Network | Chain ID | RPC URL | Explorer |
|---------|----------|---------|----------|
| **Monad Testnet** | 10143 | https://testnet-rpc.monad.xyz | https://explorer.testnet.monad.xyz |
| **Ethereum Sepolia** | 11155111 | https://sepolia.infura.io/v3/... | https://sepolia.etherscan.io |

### Contract Addresses

Update after deployment in [frontend/constants/web3.ts](frontend/constants/web3.ts):

```typescript
export const CONTRACT_ADDRESSES = {
  10143: '0x...', // Monad Testnet
  11155111: '0x...', // Sepolia
}
```

## 🐛 Troubleshooting

### Backend Issues
**Issue**: `Cannot read properties of undefined (reading 'getChainName')`
**Fix**: Fixed `this` context binding in controllers - See [commit history]

**Issue**: IPFS upload fails (503 errors)
**Fix**: IPFS now optional with graceful fallback to direct URLs

### Frontend Issues
**Issue**: "Transaction hash: pending" never updates
**Fix**: Use gasless minting (MetaMask Delegation) for real on-chain transactions

**Issue**: Smart account not found
**Fix**: Ensure Privy is configured and user has signed delegation

### Envio Issues
**Issue**: Events not syncing
**Fix**: Check RPC URL, contract addresses, and run `npm run codegen`

## 🤝 Contributing

We welcome contributions! See our contributing guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file.

## 🏆 Hackathon Submission

**Built for**: MetaMask x Monad x Envio Hackathon 2024

**Categories**:
- 🎨 Best Use of AI in Web3
- ⚡ Best Gasless Transaction Implementation (MetaMask Delegation)
- 🔗 Best Cross-Chain Application
- 📊 Best Use of Envio Indexer

**Innovation Highlights**:
1. **First AI NFT platform with MetaMask Delegation** - Zero gas fees for users
2. **Real-time indexing** - Envio provides instant blockchain data access
3. **Production-ready architecture** - Scalable, secure, and well-documented
4. **Exceptional UX** - One-click NFT creation from prompt to blockchain

## 🔗 Links

- **GitHub**: [chainweave-ai](https://github.com/TheSoftNode/chainweave-ai)
- **Documentation**: [docs/](./docs)
- **Demo Video**: [Coming Soon]
- **Live Demo**: [Coming Soon]

## 💬 Contact

- **GitHub**: [@TheSoftNode](https://github.com/TheSoftNode)
- **Email**: contact@chainweave.ai
- **Twitter**: [@ChainWeaveAI](https://twitter.com/ChainWeaveAI)

---

**Built with ❤️ using MetaMask Delegation, Monad, and Envio**
