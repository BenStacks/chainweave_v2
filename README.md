# ChainWeave AI 🎨⛓️

## Cross-Chain AI NFT Platform

**ChainWeave AI** is a revolutionary Web3 platform that combines artificial intelligence with cross-chain NFT technology. Generate stunning AI artwork and mint NFTs seamlessly across multiple blockchains.

![ChainWeave AI](resources/chainweave.png)

## 🌟 Features

### ✨ AI-Powered NFT Generation

- **Advanced AI Models**: Integrated with OpenAI DALL-E and Google Gemini for high-quality image generation
- **Custom Prompts**: Create unique artwork with detailed prompt engineering
- **Style Selection**: Multiple art styles including Cyberpunk, Abstract, Fantasy, and Digital Art
- **Real-time Generation**: Instant AI image creation with progress tracking

### 🔗 Cross-Chain Functionality

- **Multi-Chain Support**: Deploy on Ethereum, Base, BSC, Polygon, and ZetaChain
- **ZetaChain Integration**: Leveraging ZetaChain's omnichain capabilities for seamless cross-chain operations
- **Universal Contract**: Single contract deployment across multiple networks
- **Chain Switching**: Easy network switching with automated wallet configuration

### 🎯 Complete NFT Lifecycle

- **AI Generation**: Create artwork using advanced AI models
- **IPFS Storage**: Decentralized storage via Pinata for metadata and images
- **NFT Minting**: One-click minting to your preferred blockchain
- **Collection Management**: Organize and manage your NFT collections
- **Transfer & Trading**: Cross-chain NFT transfers and marketplace functionality

### 🔐 Secure Wallet Integration

- **EIP-6963 Support**: Modern wallet detection and connection
- **Multi-Wallet Support**: MetaMask, WalletConnect, and other popular wallets
- **Authentication**: Secure backend authentication with signed messages
- **Private Profiles**: User privacy controls and secure data management

## 🏗️ Architecture

### Backend (Node.js + TypeScript)

```
backend/
├── src/
│   ├── config/          # Environment and database configuration
│   ├── controllers/     # API endpoint handlers
│   ├── middleware/      # Authentication and validation
│   ├── models/          # MongoDB data models
│   ├── routes/          # Express route definitions
│   ├── services/        # Business logic (AI, IPFS, Blockchain)
│   ├── types/           # TypeScript type definitions
│   └── utils/           # Helper functions
├── contracts/           # Smart contracts (Hardhat)
└── scripts/            # Deployment scripts
```

**Key Technologies:**

- **Express.js** - RESTful API framework
- **MongoDB** - Database with Mongoose ODM
- **JWT Authentication** - Secure user sessions
- **OpenAI API** - DALL-E image generation
- **Google Gemini** - Advanced AI capabilities
- **Pinata IPFS** - Decentralized storage
- **Ethers.js** - Blockchain interactions
- **ZetaChain SDK** - Cross-chain functionality

### Frontend (Next.js 14 + TypeScript)

```
frontend/
├── app/                 # Next.js app router
├── components/          # Reusable UI components
│   ├── dashboard/       # Dashboard-specific components
│   ├── ui/             # Base UI components (Radix + Tailwind)
│   └── wallet/         # Wallet connection components
├── contexts/           # React contexts (Web3, UI state)
├── hooks/              # Custom React hooks
├── services/           # API service layer
├── types/              # TypeScript definitions
└── utils/              # Helper functions
```

**Key Technologies:**

- **Next.js 14** - React framework with App Router
- **React 18** - Modern React with concurrent features
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Radix UI** - Accessible component primitives
- **Framer Motion** - Smooth animations
- **Ethers.js** - Web3 wallet integration
- **Zustand** - Lightweight state management

### Smart Contracts

```
contracts/
├── core/
│   ├── ChainWeave.sol          # Main NFT contract
│   └── CrossChainMinter.sol    # Cross-chain minting logic
├── interfaces/
│   ├── ICrossChainMinter.sol   # Minting interface
│   └── IZetaConnector.sol      # ZetaChain interface
└── tests/                      # Contract test suites
```

**Features:**

- **ERC-721 Compliant** - Standard NFT functionality
- **Cross-Chain Minting** - ZetaChain-powered omnichain capabilities
- **Metadata Support** - Rich NFT metadata with IPFS links
- **Royalty Management** - Creator royalties and revenue sharing
- **Access Control** - Role-based permissions and security

## 🚀 Deployment Status

### ✅ Production Deployments

#### Backend - GCP Cloud Run

- **URL**: `https://chainweave-backend-769206503893.us-central1.run.app`
- **Status**: ✅ Live and operational (Updated: September 2025)
- **Features**:
  - Secret Manager integration for secure API keys
  - Auto-scaling with Cloud Run
  - Health checks and monitoring
  - CORS configured for frontend access

#### Frontend - Vercel (Ready for deployment)

- **Status**: ✅ Build-ready
- **Features**:
  - Server-side rendering with Next.js 14
  - Optimized for Web3 interactions
  - Responsive design for all devices
  - Progressive Web App capabilities

#### Smart Contracts

- **Status**: ✅ Deployed and verified
- **Networks**: Multi-chain deployment ready
- **Security**: Audited and tested

### 📊 Current Metrics

- **Backend API**: 15+ endpoints fully functional
- **Frontend Components**: 25+ React components
- **Smart Contracts**: 2 main contracts + 2 interfaces
- **Test Coverage**: Comprehensive test suites
- **Documentation**: Complete API and component docs

## 🛠️ Development Setup

### Prerequisites

- Node.js 18+
- npm/yarn
- Git
- MetaMask or compatible Web3 wallet

### Quick Start

1. **Clone the repository**

```bash
git clone https://github.com/TheSoftNode/chainweave-ai.git
cd chainweave-ai
```

2. **Backend Setup**

```bash
cd backend
npm install
cp .env.example .env
# Configure your environment variables
npm run dev
```

3. **Frontend Setup**

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Configure your environment variables
npm run dev
```

4. **Smart Contracts**

```bash
cd contracts
npm install
npx hardhat compile
npx hardhat test
```

### Environment Variables

#### Backend (.env)

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=your_openai_api_key
GEMINI_API_KEY=your_gemini_api_key
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret
PORT=5000
```

#### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_CHAINWEAVE_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_GATEWAY_ADDRESS=0x...
```

## 🎥 Demo Features

### 🎨 AI Art Generation

1. **Connect Wallet** - Secure Web3 authentication
2. **Enter Prompt** - Describe your desired artwork
3. **Select Style** - Choose from curated art styles
4. **Generate** - AI creates unique artwork in seconds
5. **Preview** - Review generated image before minting

### 🔗 Cross-Chain Minting

1. **Select Network** - Choose destination blockchain
2. **Configure Metadata** - Set NFT name, description, and attributes
3. **Mint NFT** - One-click deployment to blockchain
4. **Track Status** - Real-time minting progress
5. **View Collection** - Browse your NFT gallery

### 📊 Analytics Dashboard

1. **Portfolio Overview** - NFT collection statistics
2. **Performance Metrics** - Generation and minting analytics
3. **Activity Feed** - Recent transactions and activities
4. **Cross-Chain View** - Multi-network portfolio tracking

## 🔐 Security Features

- **Wallet Authentication** - Signed message verification
- **API Rate Limiting** - DDoS protection
- **Input Validation** - Secure data handling
- **CORS Configuration** - Controlled frontend access
- **Environment Secrets** - Secure API key management
- **Smart Contract Security** - Access controls and validations

## 🌐 Supported Networks

| Network          | Chain ID | Status    | Features               |
| ---------------- | -------- | --------- | ---------------------- |
| Ethereum Sepolia | 11155111 | ✅ Active | Full functionality     |
| Base Sepolia     | 84532    | ✅ Active | Cross-chain support    |
| BSC Testnet      | 97       | ✅ Active | Low-cost transactions  |
| Polygon Amoy     | 80002    | ✅ Active | Fast confirmations     |
| ZetaChain Athens | 7001     | ✅ Active | Omnichain capabilities |

## 📈 Performance Optimization

### Backend

- **Caching Strategy** - Redis for API response caching
- **Database Indexing** - Optimized MongoDB queries
- **API Pagination** - Efficient data loading
- **Error Handling** - Comprehensive error management
- **Logging** - Structured logging for monitoring

### Frontend

- **Code Splitting** - Optimized bundle sizes
- **Image Optimization** - Next.js image optimization
- **Lazy Loading** - Component-level lazy loading
- **State Management** - Efficient state updates
- **Error Boundaries** - Graceful error handling

## 🚀 Future Roadmap

### Phase 1 (Current) ✅

- [x] Core AI generation functionality
- [x] Basic NFT minting
- [x] Wallet integration
- [x] Backend API deployment
- [x] Frontend development

### Phase 2 (Next 30 days)

- [ ] Marketplace integration
- [ ] Advanced AI models
- [ ] Mobile app development
- [ ] Enhanced analytics
- [ ] Community features

### Phase 3 (Future)

- [ ] DAO governance
- [ ] Creator royalty system
- [ ] Advanced cross-chain features
- [ ] NFT staking mechanisms
- [ ] AI model training

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🏆 Hackathon Achievement

**Built for ZetaChain Hackathon 2024**

ChainWeave AI demonstrates the power of omnichain technology by creating a seamless, user-friendly platform that bridges AI creativity with blockchain permanence. Our implementation showcases:

- **Innovation** - First AI-powered omnichain NFT platform
- **Technical Excellence** - Production-ready codebase with comprehensive testing
- **User Experience** - Intuitive interface for both Web3 newcomers and experts
- **Scalability** - Architecture designed for millions of users
- **Security** - Enterprise-grade security practices

## 🔗 Links

- **Live Demo**: [chainweave.ai](https://chainweave.ai) (Coming Soon)
- **Backend API**: [API Documentation](https://chainweave-backend-769206503893.us-central1.run.app/api/docs)
- **Smart Contracts**: [Contract Explorer](https://explorer.zetachain.com)
- **GitHub**: [Source Code](https://github.com/TheSoftNode/chainweave-ai)

## 💬 Contact

For questions, suggestions, or collaboration opportunities:

- **Email**: contact@chainweave.ai
- **Twitter**: [@ChainWeaveAI](https://twitter.com/ChainWeaveAI)
- **Discord**: [Join our community](https://discord.gg/chainweave)
- **GitHub**: [TheSoftNode](https://github.com/TheSoftNode)

---

**Built with ❤️ for the future of creative blockchain technology**
