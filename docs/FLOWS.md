# ChainWeave AI - User Flows & Sequences

## 1. Overview

This document provides comprehensive documentation of all user flows, system sequences, and component interactions in ChainWeave AI - a cross-chain AI-powered NFT generation platform built on Ethereum Sepolia and Monad Testnet.

**Purpose:**
- Understand complete user journeys from wallet connection to NFT minting
- Visualize system architecture and data flow
- Document API sequences and blockchain interactions
- Guide developers on integration patterns
- Troubleshoot issues by understanding flow dependencies

**Key Features:**
- **Gasless Minting**: MetaMask Delegation Framework for zero-gas NFT minting
- **AI Generation**: Google Gemini + OpenAI DALL-E powered artwork creation
- **Cross-Chain**: Support for Ethereum Sepolia (11155111) and Monad Testnet (10143)
- **Real-time Indexing**: Envio indexer for blockchain event tracking
- **IPFS Storage**: Decentralized metadata and image storage

---

## 2. Complete User Journeys

### 2.1 Wallet Connection Flow

The wallet connection flow handles user authentication through Privy, which supports email, social login, and wallet connections.

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant WalletButton
    participant PrivyProvider
    participant PrivySDK
    participant Backend
    participant MongoDB

    User->>Browser: Navigate to ChainWeave AI
    Browser->>PrivyProvider: Load application
    PrivyProvider->>PrivySDK: Initialize Privy client

    Note over PrivySDK: Check for existing session

    alt Has Active Session
        PrivySDK-->>PrivyProvider: Return user session
        PrivyProvider-->>WalletButton: User authenticated
        WalletButton-->>User: Show connected state
    else No Active Session
        User->>WalletButton: Click "Connect Wallet"
        WalletButton->>PrivySDK: Call login()
        PrivySDK->>User: Show Privy modal

        alt Email Login
            User->>PrivySDK: Enter email
            PrivySDK->>User: Send verification code
            User->>PrivySDK: Enter code
            PrivySDK->>PrivySDK: Create embedded wallet
        else Social Login
            User->>PrivySDK: Select Google/Twitter
            PrivySDK->>OAuth Provider: Authenticate
            OAuth Provider-->>PrivySDK: Auth token
            PrivySDK->>PrivySDK: Create embedded wallet
        else Wallet Connection
            User->>PrivySDK: Select MetaMask
            PrivySDK->>MetaMask: Request connection
            MetaMask->>User: Approve connection?
            User->>MetaMask: Approve
            MetaMask-->>PrivySDK: Wallet address
        end

        PrivySDK-->>PrivyProvider: Authentication complete
        PrivyProvider->>Backend: POST /auth/wallet/connect

        Note over Backend: {<br/>  walletAddress: "0x...",<br/>  username: optional<br/>}

        Backend->>MongoDB: Find or create user
        MongoDB-->>Backend: User document
        Backend-->>PrivyProvider: {success: true, token: "jwt..."}

        PrivyProvider->>Browser: Store auth token
        PrivyProvider-->>WalletButton: Update wallet state
        WalletButton-->>User: Show connected (0x1234...5678)
    end
```

**State Management:**
- `usePrivyWallet` hook manages connection state
- Stores: `isConnected`, `address`, `chainId`, `isConnecting`
- Auth token stored in localStorage: `chainweave_auth_token`

**Error Handling:**
- Network timeout → Show retry button
- User rejection → Return to initial state
- Unsupported chain → Show chain switch prompt

---

### 2.2 Smart Account & Delegation Setup Flow

MetaMask Smart Accounts enable gasless transactions through the Delegation Framework (ERC-7710).

```mermaid
sequenceDiagram
    participant User
    participant Dashboard
    participant SmartAccountProvider
    participant MetaMask
    participant SmartAccountHook
    participant DelegationHook
    participant DelegationToolkit
    participant Bundler
    participant Paymaster

    User->>Dashboard: Access NFT creation
    Dashboard->>SmartAccountProvider: Initialize context

    Note over SmartAccountProvider: Check if setup needed

    SmartAccountProvider->>MetaMask: Request window.ethereum
    MetaMask-->>SmartAccountProvider: Provider available

    SmartAccountProvider->>MetaMask: eth_requestAccounts
    MetaMask->>User: Connect to ChainWeave?
    User->>MetaMask: Approve
    MetaMask-->>SmartAccountProvider: [address]

    SmartAccountProvider->>SmartAccountProvider: Create signer account
    SmartAccountProvider->>SmartAccountHook: createSmartAccount(signer, chainId)

    Note over SmartAccountHook: Create Hybrid Smart Account

    SmartAccountHook->>DelegationToolkit: toMetaMaskSmartAccount()

    Note over DelegationToolkit: Config:<br/>- Implementation: Hybrid<br/>- Owner: EOA address<br/>- Passkeys: []

    DelegationToolkit->>DelegationToolkit: Generate deterministic address
    DelegationToolkit-->>SmartAccountHook: Smart Account object

    SmartAccountHook->>Bundler: Check deployment status
    Bundler-->>SmartAccountHook: getBytecode()

    alt Not Deployed
        Note over SmartAccountHook: Will auto-deploy<br/>on first UserOp
        SmartAccountHook-->>SmartAccountProvider: {account, isDeployed: false}
    else Already Deployed
        SmartAccountHook-->>SmartAccountProvider: {account, isDeployed: true}
    end

    rect rgb(200, 220, 250)
        Note over User,Paymaster: Delegation Creation (One-time)

        User->>Dashboard: Enable gasless minting
        Dashboard->>DelegationHook: createNFTMintingDelegation()

        Note over DelegationHook: Delegation params:<br/>- Delegator: Smart Account<br/>- Delegate: Smart Account<br/>- Scope: NFT mint function<br/>- Max mints: 10<br/>- Validity: 7 days

        DelegationHook->>DelegationToolkit: createDelegation()
        DelegationToolkit->>DelegationToolkit: Build delegation object

        Note over DelegationToolkit: Delegation structure:<br/>- FunctionCall scope<br/>- Target: NFT contract<br/>- Selector: mintNFT(address,string)

        DelegationToolkit->>MetaMask: Request signature (EIP-712)
        MetaMask->>User: Sign delegation?

        Note over User: This allows gasless<br/>NFT minting for 7 days

        User->>MetaMask: Approve signature
        MetaMask-->>DelegationToolkit: Signature (0x...)

        DelegationToolkit-->>DelegationHook: Signed delegation
        DelegationHook-->>Dashboard: Delegation ready

        Dashboard-->>User: "Gasless minting enabled! ✓"
    end

    SmartAccountProvider-->>User: Setup complete
```

**Smart Account Architecture:**
- **Implementation**: Hybrid (EOA owner + optional passkeys)
- **Deployment**: Lazy - deploys on first transaction
- **Deterministic**: Same EOA = same Smart Account address
- **ERC-4337**: Compatible with account abstraction infrastructure

**Delegation Caveats:**
- Function-scoped: Only `mintNFT(address,string)` allowed
- Target-scoped: Only ChainWeaveNFT contract
- Time-limited: 7 days validity
- Count-limited: Maximum 10 mints

---

### 2.3 NFT Creation Flow (Gasless)

The primary flow using MetaMask Delegation for zero-gas minting with real blockchain transactions.

```mermaid
sequenceDiagram
    participant User
    participant CreateForm
    participant AIService(Frontend)
    participant Backend
    participant Gemini
    participant OpenAI
    participant IPFS
    participant MongoDB
    participant SmartAccount
    participant Bundler
    participant Paymaster
    participant NFTContract
    participant EnvioIndexer

    User->>CreateForm: Enter prompt "Cyberpunk dragon"
    User->>CreateForm: Select chain & style
    User->>CreateForm: Click "Create NFT"

    CreateForm->>CreateForm: Validate form
    CreateForm->>CreateForm: setIsCreating(true)

    rect rgb(255, 240, 220)
        Note over User,MongoDB: Step 1: AI Generation

        CreateForm->>CreateForm: updateStepStatus(0, 'active')
        CreateForm->>Backend: POST /ai/generate

        Note over Backend: {<br/>  prompt: "Cyberpunk dragon",<br/>  destinationChainId: 10143,<br/>  style: "digital-art"<br/>}

        Backend->>Gemini: generateContent()
        Note over Gemini: Enhance prompt with<br/>artistic details
        Gemini-->>Backend: Enhanced description

        Backend->>OpenAI: images.generate()
        Note over OpenAI: DALL-E 3<br/>1024x1024, HD quality
        OpenAI-->>Backend: Image URL

        Backend->>Gemini: Generate NFT name
        Gemini-->>Backend: "Cyber Dragon Ascension"

        Backend->>Gemini: Generate NFT description
        Gemini-->>Backend: Rich description text

        Backend->>IPFS: Upload image
        IPFS-->>Backend: Image CID (QmAbc...)

        Backend->>Backend: Build metadata JSON
        Note over Backend: {<br/>  name: "Cyber Dragon...",<br/>  description: "...",<br/>  image: "ipfs://QmAbc...",<br/>  attributes: [...]<br/>}

        Backend->>IPFS: Upload metadata
        IPFS-->>Backend: Metadata CID (QmDef...)

        Backend->>MongoDB: Create NFT request
        Note over MongoDB: Status: PENDING<br/>AI data populated

        Backend-->>CreateForm: {<br/>  success: true,<br/>  imageUrl: "...",<br/>  tokenURI: "ipfs://QmDef..."<br/>}

        CreateForm->>CreateForm: setGeneratedImage(imageUrl)
        CreateForm->>CreateForm: updateStepStatus(0, 'completed')
    end

    rect rgb(230, 245, 255)
        Note over User,MongoDB: Step 2: Metadata Preparation

        CreateForm->>CreateForm: updateStepStatus(1, 'active')
        CreateForm->>CreateForm: Build on-chain metadata
        Note over CreateForm: Add chain-specific info,<br/>timestamp, creator address
        CreateForm->>CreateForm: updateStepStatus(1, 'completed')
    end

    rect rgb(220, 255, 230)
        Note over User,EnvioIndexer: Step 3: Gasless Blockchain Mint

        CreateForm->>CreateForm: updateStepStatus(2, 'active')

        alt Gasless Minting (Recommended)
            CreateForm->>SmartAccount: mintNFTWithDelegation()

            Note over SmartAccount: Params:<br/>- recipient: user address<br/>- tokenURI: ipfs://...<br/>- chainId: 10143

            SmartAccount->>DelegationHook: redeemDelegation()

            DelegationHook->>DelegationToolkit: createExecution()
            Note over DelegationToolkit: Encode mintNFT call

            DelegationToolkit->>DelegationToolkit: Encode redeemDelegations()
            Note over DelegationToolkit: Wrap execution in<br/>delegation redemption

            DelegationToolkit->>Bundler: sendUserOperation()

            Note over Bundler: UserOp structure:<br/>- account: Smart Account<br/>- callData: redeemDelegations()<br/>- signature: delegation proof

            Bundler->>Paymaster: getPaymasterData()
            Paymaster-->>Bundler: Sponsor gas

            Note over Paymaster: Validates:<br/>- Delegation signature<br/>- Function selector<br/>- Target contract<br/>✓ Approves gas sponsorship

            Bundler->>Bundler: Build UserOp bundle
            Bundler->>Blockchain: Submit transaction
            Blockchain-->>Bundler: Transaction hash

            Bundler-->>DelegationHook: UserOp hash
            DelegationHook->>Bundler: waitForUserOperationReceipt()

            Note over Bundler: Polling for receipt...<br/>⏳ ~15-30 seconds

            Blockchain->>NFTContract: Execute mintNFT()
            NFTContract->>NFTContract: Mint token #123
            NFTContract->>Blockchain: Emit NFTMinted event

            Blockchain-->>Bundler: Receipt confirmed
            Bundler-->>DelegationHook: {<br/>  transactionHash: "0xabc...",<br/>  receipt: {...}<br/>}

            DelegationHook-->>CreateForm: Transaction hash

            Note over CreateForm: ✅ Real on-chain transaction!<br/>Verifiable on block explorer

        else Backend Minting (Fallback)
            Note over CreateForm,MongoDB: ⚠️ Database only, no blockchain

            CreateForm->>Backend: POST /requests
            Backend->>MongoDB: Create request
            MongoDB-->>Backend: Request ID
            Backend-->>CreateForm: {requestId, status: "PENDING"}

            Note over CreateForm: Backend will process later<br/>Not recommended for production
        end

        CreateForm->>CreateForm: setTransactionHash(txHash)
        CreateForm->>CreateForm: updateStepStatus(2, 'completed')
        CreateForm->>CreateForm: updateStepStatus(3, 'completed')
    end

    rect rgb(255, 230, 250)
        Note over EnvioIndexer,MongoDB: Step 4: Indexing & Sync

        NFTContract->>Blockchain: Event: NFTMinted(tokenId, owner, tokenURI)
        Blockchain->>EnvioIndexer: Detect event (real-time)

        EnvioIndexer->>EnvioIndexer: Parse event data
        EnvioIndexer->>EnvioIndexer: Store in local DB

        Note over EnvioIndexer: Can query:<br/>- All mints by user<br/>- Token metadata<br/>- Transfer history

        CreateForm->>Backend: Refresh collection
        Backend->>MongoDB: Find user's NFTs
        MongoDB-->>Backend: NFT list
        Backend-->>CreateForm: Updated collection
    end

    CreateForm-->>User: "NFT Minted Successfully! 🎉"
    CreateForm->>CreateForm: Show transaction link
    CreateForm->>CreateForm: Show "View on Explorer" button
```

**Step Breakdown:**

**Step 1 - AI Generation** (~30-60 seconds)
- Gemini enhances prompt with artistic details
- DALL-E 3 generates 1024x1024 HD image
- Gemini creates compelling name & description
- Images uploaded to IPFS via Pinata
- Metadata JSON uploaded to IPFS
- Database record created (PENDING status)

**Step 2 - Metadata Preparation** (instant)
- Add chain-specific attributes
- Include creator address
- Add timestamp and platform info
- Prepare for blockchain submission

**Step 3 - Gasless Mint** (~15-30 seconds)
- Smart Account creates execution
- Delegation validates permissions
- Bundler packages UserOperation
- Paymaster sponsors gas fees
- Transaction submitted to blockchain
- Real on-chain transaction with verifiable hash

**Step 4 - Indexing** (real-time)
- Envio detects NFTMinted event
- Parses token ID, owner, URI
- Stores in indexed database
- Available for instant queries

**Gas Costs:**
- **With Delegation**: 0 ETH (sponsored by paymaster)
- **Without Delegation**: ~0.001-0.003 ETH (varies by network)

---

### 2.4 NFT Creation Flow (Backend)

Alternative flow for backend-processed minting (creates database records, not always on-chain).

```mermaid
sequenceDiagram
    participant User
    participant CreateForm
    participant Backend
    participant AI(Gemini/OpenAI)
    participant IPFS
    participant MongoDB
    participant BlockchainService
    participant Blockchain

    User->>CreateForm: Create NFT (backend mode)
    CreateForm->>Backend: POST /requests

    Note over Backend: {<br/>  prompt: "...",<br/>  destinationChainId: 11155111<br/>}

    Backend->>MongoDB: Create NFT request
    Note over MongoDB: Status: PENDING
    MongoDB-->>Backend: Request ID
    Backend-->>CreateForm: {requestId, status: "PENDING"}

    CreateForm->>CreateForm: Poll for updates

    loop Every 1 second (max 30 seconds)
        CreateForm->>Backend: GET /requests/id/{requestId}
        Backend->>MongoDB: Find request
        MongoDB-->>Backend: Request data
        Backend-->>CreateForm: {status, transactionHash?}

        alt Status changed
            CreateForm->>CreateForm: Update UI
        end
    end

    Note over Backend,Blockchain: Background Processing

    Backend->>Backend: processPendingRequests()
    Backend->>MongoDB: Find PENDING requests (batch)

    loop For each request
        Backend->>AI: Generate artwork
        AI-->>Backend: Image URL

        Backend->>IPFS: Upload image & metadata
        IPFS-->>Backend: Token URI

        Backend->>MongoDB: Update request (AI_COMPLETED)

        Backend->>BlockchainService: completeAIGeneration()
        BlockchainService->>BlockchainService: Estimate gas
        BlockchainService->>Blockchain: Send transaction

        alt Transaction succeeds
            Blockchain-->>BlockchainService: Receipt
            BlockchainService->>MongoDB: Update (transactionHash)
            BlockchainService->>MongoDB: Update status (COMPLETED)
        else Transaction fails
            Blockchain-->>BlockchainService: Error
            BlockchainService->>MongoDB: Update status (FAILED)
        end
    end

    CreateForm->>Backend: GET /requests/id/{requestId}
    Backend->>MongoDB: Find request
    MongoDB-->>Backend: {status: COMPLETED, txHash: "0x..."}
    Backend-->>CreateForm: Transaction complete

    CreateForm-->>User: "NFT minted! (via backend)"
```

**Limitations:**
- No real-time feedback during AI generation
- Requires backend transaction signing
- May not create actual blockchain transactions
- Database records may not match blockchain state
- **Recommendation**: Use gasless flow for production

---

### 2.5 Collection Viewing Flow

Users can view their NFT collection with real-time data from the backend and indexer.

```mermaid
sequenceDiagram
    participant User
    participant CollectionPage
    participant NFTGallery
    participant Backend
    participant MongoDB
    participant EnvioIndexer
    participant IPFS

    User->>CollectionPage: Navigate to /dashboard/collection
    CollectionPage->>CollectionPage: Check authentication

    alt Not authenticated
        CollectionPage->>ProtectedRoute: Validate
        ProtectedRoute-->>User: Redirect to wallet connect
    else Authenticated
        CollectionPage->>NFTGallery: Render gallery
        NFTGallery->>NFTGallery: setIsLoading(true)

        NFTGallery->>Backend: GET /requests/collection
        Note over Backend: Auth: Bearer {token}

        Backend->>Backend: Verify JWT
        Backend->>Backend: Extract wallet address
        Backend->>MongoDB: Find NFTs by wallet

        Note over MongoDB: Query:<br/>- walletAddress: "0x..."<br/>- Sort: createdAt DESC<br/>- Populate: metadata, AI data

        MongoDB-->>Backend: NFT documents []

        Backend->>Backend: Format for frontend
        Note over Backend: Map to BackendNFTMetadata:<br/>- title, description<br/>- imageUrl, metadataUrl<br/>- status, chain<br/>- likes[], views<br/>- tokenId, txHash

        Backend-->>NFTGallery: {<br/>  success: true,<br/>  data: {<br/>    nfts: [...],<br/>    pagination: {...}<br/>  }<br/>}

        NFTGallery->>NFTGallery: setNfts(data.nfts)
        NFTGallery->>NFTGallery: setIsLoading(false)

        loop For each NFT
            NFTGallery->>NFTGallery: Render NFT card

            alt Has imageUrl
                NFTGallery->>IPFS: Fetch image
                IPFS-->>NFTGallery: Image data
                NFTGallery->>NFTGallery: Display image
            else No imageUrl
                NFTGallery->>NFTGallery: Show placeholder
            end
        end

        NFTGallery-->>User: Display collection

        User->>NFTGallery: Click "Like" on NFT
        NFTGallery->>Backend: POST /requests/{id}/like
        Backend->>MongoDB: Toggle like

        alt User already liked
            MongoDB->>MongoDB: Remove user from likes[]
        else User hasn't liked
            MongoDB->>MongoDB: Add user to likes[]
        end

        MongoDB-->>Backend: Updated likes
        Backend-->>NFTGallery: {liked: true/false, totalLikes: N}

        NFTGallery->>NFTGallery: Update UI optimistically
        NFTGallery-->>User: Heart filled/unfilled

        User->>NFTGallery: Click "View on Explorer"
        NFTGallery->>NFTGallery: Determine chain

        alt Ethereum Sepolia
            NFTGallery->>Browser: Open etherscan.io/tx/{hash}
        else Monad Testnet
            NFTGallery->>Browser: Open monadexplorer.com/tx/{hash}
        end
    end
```

**NFT Card Data:**
- **Title**: AI-generated or user-provided name
- **Description**: Truncated to 2 lines
- **Image**: IPFS URL or HTTP URL
- **Status**: Minted, Pending, Failed
- **Chain**: Ethereum Sepolia or Monad Testnet
- **Token ID**: On-chain token identifier (if minted)
- **Likes**: Array of wallet addresses
- **Views**: Total view count
- **Transaction Hash**: Link to block explorer

---

### 2.6 Gallery Browsing Flow

Public gallery for exploring all NFTs minted on the platform.

```mermaid
sequenceDiagram
    participant User
    participant GalleryPage
    participant Backend
    participant MongoDB
    participant EnvioIndexer
    participant IPFS

    User->>GalleryPage: Navigate to /gallery
    GalleryPage->>GalleryPage: Initialize filters

    Note over GalleryPage: Default state:<br/>- page: 1<br/>- limit: 20<br/>- chain: "all"<br/>- category: "all"<br/>- sortBy: "latest"

    GalleryPage->>Backend: GET /requests?page=1&limit=20

    Backend->>MongoDB: Query NFTs
    Note over MongoDB: Find:<br/>- status: COMPLETED<br/>- Populate: metadata<br/>- Sort: createdAt DESC

    MongoDB-->>Backend: NFT list + pagination
    Backend-->>GalleryPage: {<br/>  success: true,<br/>  data: {<br/>    nfts: [...],<br/>    pagination: {<br/>      page: 1,<br/>      totalPages: 5,<br/>      totalItems: 100<br/>    }<br/>  }<br/>}

    GalleryPage->>GalleryPage: Render NFT grid

    User->>GalleryPage: Select filter "Monad Testnet"
    GalleryPage->>Backend: GET /requests?chainId=10143
    Backend->>MongoDB: Find by chainId
    MongoDB-->>Backend: Filtered NFTs
    Backend-->>GalleryPage: Updated results
    GalleryPage->>GalleryPage: Re-render grid

    User->>GalleryPage: Click on NFT
    GalleryPage->>GalleryPage: Open detail modal

    GalleryPage->>Backend: POST /requests/{id}/view
    Backend->>MongoDB: Increment views
    MongoDB-->>Backend: Updated views

    GalleryPage->>GalleryPage: Show NFT details

    Note over GalleryPage: Display:<br/>- Full-size image<br/>- Complete description<br/>- All attributes<br/>- Creator wallet<br/>- Mint date<br/>- Chain & token ID<br/>- Transaction link

    User->>GalleryPage: Click "View Metadata"

    alt Has metadataUrl
        GalleryPage->>IPFS: Fetch ipfs://{cid}
        IPFS-->>GalleryPage: JSON metadata
        GalleryPage->>GalleryPage: Show formatted JSON
    else No metadataUrl
        GalleryPage->>GalleryPage: Show "Metadata not available"
    end

    User->>GalleryPage: Close modal
    GalleryPage-->>User: Return to gallery
```

**Filter Options:**
- **Chain**: All, Ethereum Sepolia, Monad Testnet
- **Category**: All, Art, Gaming, Photography, Music
- **Sort**: Latest, Most Liked, Most Viewed
- **Search**: Text search in prompt/name

---

## 3. Component Interaction Diagrams

### 3.1 Frontend Component Hierarchy

```mermaid
graph TB
    App[App Layout]
    App --> Providers[Providers]
    App --> Pages[Pages]

    Providers --> PrivyProvider
    Providers --> SmartAccountProvider
    Providers --> QueryClientProvider

    PrivyProvider --> WagmiProvider
    SmartAccountProvider --> useSmartAccount
    SmartAccountProvider --> useDelegation

    Pages --> Landing[Landing Page]
    Pages --> Dashboard[Dashboard Pages]
    Pages --> Gallery[Gallery Page]

    Dashboard --> Overview[Overview]
    Dashboard --> Create[Create]
    Dashboard --> Collection[Collection]

    Create --> CreateNFTForm
    Create --> AIGeneratorForm
    Create --> NFTPreview

    CreateNFTForm --> usePrivyWallet
    CreateNFTForm --> useSmartAccountContext
    CreateNFTForm --> apiService

    Collection --> NFTGallery
    NFTGallery --> NFTCard[NFT Card Components]

    Gallery --> PublicGallery[Public Gallery]
    PublicGallery --> NFTGrid

    style SmartAccountProvider fill:#e1f5ff
    style CreateNFTForm fill:#fff4e1
    style apiService fill:#ffe1e1
```

### 3.2 State Management Flow

```mermaid
graph LR
    User[User Action]
    User --> Component[Component]

    Component --> LocalState[useState]
    Component --> Context[Context API]
    Component --> API[API Service]

    Context --> PrivyCtx[Privy Context]
    Context --> SmartAccCtx[Smart Account Context]

    PrivyCtx --> Wallet[Wallet State]
    SmartAccCtx --> SmartAcc[Smart Account State]
    SmartAccCtx --> Delegation[Delegation State]

    API --> Backend[Backend]
    Backend --> MongoDB[(MongoDB)]

    MongoDB --> Backend
    Backend --> Component
    Component --> UI[UI Update]

    style Context fill:#e1ffe1
    style API fill:#ffe1f5
    style MongoDB fill:#e1e1ff
```

### 3.3 Authentication Flow

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated

    Unauthenticated --> Connecting: Click Connect
    Connecting --> Authenticating: Privy Login
    Authenticating --> CreatingUser: Auth Success
    CreatingUser --> Authenticated: User Created/Found

    Authenticating --> Unauthenticated: Auth Failed

    Authenticated --> [*]: Logout

    Authenticated --> CheckingChain: Validate Chain
    CheckingChain --> WrongChain: Unsupported
    CheckingChain --> ReadyToUse: Supported

    WrongChain --> SwitchingChain: Switch Network
    SwitchingChain --> ReadyToUse: Success
    SwitchingChain --> WrongChain: Failed

    ReadyToUse --> SetupSmartAccount: Enable Gasless
    SetupSmartAccount --> CreatingDelegation: Account Ready
    CreatingDelegation --> GaslessReady: Delegation Signed

    note right of GaslessReady
        User can now mint NFTs
        without paying gas fees!
    end note
```

---

## 4. Backend Processing Flow

### 4.1 Request Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING: Request Created

    PENDING --> PROCESSING: Backend picks up

    PROCESSING --> AI_COMPLETED: AI Generation Done
    PROCESSING --> FAILED: AI Failed

    AI_COMPLETED --> CROSS_CHAIN_PENDING: Blockchain Submit

    CROSS_CHAIN_PENDING --> COMPLETED: Transaction Confirmed
    CROSS_CHAIN_PENDING --> FAILED: Transaction Failed

    COMPLETED --> [*]
    FAILED --> PENDING: Retry (max 3)
    FAILED --> [*]: Max Retries

    PENDING --> CANCELLED: User Cancels
    PROCESSING --> CANCELLED: User Cancels
    CANCELLED --> [*]

    note right of COMPLETED
        NFT minted on blockchain
        Indexed by Envio
        Visible in collection
    end note

    note right of FAILED
        Error logged
        Retry available
        Refund processed
    end note
```

### 4.2 AI Service Processing

```mermaid
flowchart TD
    Start[Receive AI Request] --> ValidatePrompt{Validate Prompt}

    ValidatePrompt -->|Invalid| ReturnError[Return Error]
    ValidatePrompt -->|Valid| EnhancePrompt[Gemini: Enhance Prompt]

    EnhancePrompt --> CheckGemini{Gemini Available?}
    CheckGemini -->|Yes| UseGemini[Use Enhanced Description]
    CheckGemini -->|No| UseOriginal[Use Original Prompt]

    UseGemini --> GenerateImage[OpenAI: Generate Image]
    UseOriginal --> GenerateImage

    GenerateImage --> CheckOpenAI{OpenAI Available?}
    CheckOpenAI -->|Yes| GetImage[Get DALL-E Image]
    CheckOpenAI -->|No| Fallback[Use Placeholder]

    GetImage --> UploadImage[Upload to IPFS]
    Fallback --> UploadImage

    UploadImage --> CheckIPFS{IPFS Success?}
    CheckIPFS -->|Yes| CreateMetadata[Build Metadata]
    CheckIPFS -->|No| UseDirectURL[Use Direct URL]

    CreateMetadata --> GenerateName[Gemini: Create Name]
    UseDirectURL --> CreateMetadata

    GenerateName --> GenerateDesc[Gemini: Create Description]
    GenerateDesc --> UploadMetadata[Upload Metadata to IPFS]

    UploadMetadata --> ReturnResult[Return AI Result]
    ReturnResult --> End[End]

    ReturnError --> End

    style Start fill:#e1ffe1
    style ReturnResult fill:#ffe1e1
    style CheckGemini fill:#ffe1f5
    style CheckOpenAI fill:#ffe1f5
    style CheckIPFS fill:#ffe1f5
```

### 4.3 Blockchain Service Flow

```mermaid
sequenceDiagram
    participant Service as NFTRequestService
    participant AI as AIService
    participant Blockchain as BlockchainService
    participant Contract as ChainWeaveNFT
    participant DB as MongoDB

    Service->>Service: processPendingRequests()
    Service->>DB: Find PENDING (batch 5)
    DB-->>Service: [request1, request2, ...]

    loop For each request
        Service->>Service: processAIGeneration()
        Service->>DB: Update status PROCESSING

        Service->>AI: generateNFTArtwork()
        AI-->>Service: {imageUrl, metadata, tokenURI}

        Service->>DB: Set AI generation data
        Service->>DB: Update status AI_COMPLETED

        Service->>Blockchain: completeAIGeneration(requestId, tokenURI)

        Blockchain->>Contract: estimateGas()
        Contract-->>Blockchain: gasEstimate

        Blockchain->>Contract: completeAIGeneration(requestId, tokenURI)
        Note over Contract: Execute with 20% gas buffer

        Contract->>Contract: Internal processing
        Contract->>Contract: Emit AIGenerationCompleted

        Contract-->>Blockchain: Transaction receipt

        alt Success
            Blockchain->>DB: Update transactionHash
            Blockchain->>DB: Update blockNumber
            Blockchain->>DB: Update gasUsed
            Blockchain-->>Service: {success: true, txHash}
        else Failure
            Blockchain->>DB: Update status FAILED
            Blockchain->>DB: Set errorMessage
            Blockchain-->>Service: {success: false, error}
        end
    end
```

---

## 5. Blockchain Event Flow

### 5.1 Event Detection & Indexing

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant SmartContract as ChainWeaveNFT
    participant Blockchain
    participant Envio as Envio Indexer
    participant EnvioDB as Envio Database
    participant Backend
    participant MongoDB

    User->>SmartContract: Mint NFT (via delegation)
    SmartContract->>SmartContract: mintNFT(address, tokenURI)
    SmartContract->>SmartContract: _safeMint()

    SmartContract->>Blockchain: Emit NFTMinted event
    Note over Blockchain: Event data:<br/>- tokenId: 123<br/>- owner: 0xabc...<br/>- tokenURI: ipfs://...<br/>- timestamp

    SmartContract->>Blockchain: Emit Transfer event
    Note over Blockchain: Event data:<br/>- from: 0x0<br/>- to: 0xabc...<br/>- tokenId: 123

    Blockchain->>Envio: Detect events (real-time)

    Envio->>Envio: Parse NFTMinted
    Envio->>Envio: Run EventHandler.js

    Note over Envio: Handler logic:<br/>1. Extract event data<br/>2. Create/update entity<br/>3. Store in local DB

    Envio->>EnvioDB: INSERT/UPDATE NFT record

    Note over EnvioDB: Stored data:<br/>- id: chainId-tokenId<br/>- owner<br/>- tokenURI<br/>- mintedAt<br/>- transactionHash

    Envio->>Envio: Parse Transfer
    Envio->>EnvioDB: UPDATE owner if transfer

    Frontend->>Backend: GET /requests/collection
    Backend->>MongoDB: Find user NFTs
    MongoDB-->>Backend: NFT list

    Note over Backend: Optionally cross-reference<br/>with Envio for blockchain state

    Backend-->>Frontend: NFT collection
    Frontend-->>User: Display collection

    rect rgb(230, 255, 230)
        Note over Envio,EnvioDB: Envio Benefits:<br/>- Real-time indexing<br/>- GraphQL API<br/>- Historical queries<br/>- Multi-chain support
    end
```

### 5.2 Envio Configuration

```yaml
# envio/config.yaml
name: chainweave-ai
description: Cross-chain NFT indexer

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

### 5.3 Event Handler Logic

```javascript
// envio/src/EventHandlers.js (conceptual)
export const handleNFTMinted = async (event, context) => {
  const { tokenId, owner, tokenURI, timestamp } = event.params;
  const chainId = event.chainId;

  // Create unique ID
  const id = `${chainId}-${tokenId}`;

  // Store in Envio database
  await context.NFT.create({
    id,
    tokenId: BigInt(tokenId),
    owner: owner.toLowerCase(),
    tokenURI,
    mintedAt: new Date(timestamp * 1000),
    chainId,
    transactionHash: event.transactionHash,
    blockNumber: event.blockNumber,
  });

  console.log(`✅ Indexed NFT #${tokenId} on chain ${chainId}`);
};

export const handleTransfer = async (event, context) => {
  const { from, to, tokenId } = event.params;
  const chainId = event.chainId;
  const id = `${chainId}-${tokenId}`;

  // Update owner
  await context.NFT.update({
    id,
    owner: to.toLowerCase(),
    lastTransferAt: new Date(event.blockTimestamp * 1000),
  });

  console.log(`✅ Indexed transfer of token #${tokenId} to ${to}`);
};

export const handleNFTBurned = async (event, context) => {
  const { tokenId } = event.params;
  const chainId = event.chainId;
  const id = `${chainId}-${tokenId}`;

  // Mark as burned
  await context.NFT.update({
    id,
    burned: true,
    burnedAt: new Date(event.blockTimestamp * 1000),
  });

  console.log(`✅ Indexed burn of token #${tokenId}`);
};
```

---

## 6. Error Handling Flows

### 6.1 Wallet Connection Errors

```mermaid
flowchart TD
    Start[User Clicks Connect] --> CheckProvider{Provider Available?}

    CheckProvider -->|No| ShowInstall[Show MetaMask Install]
    CheckProvider -->|Yes| RequestConnection[Request Connection]

    RequestConnection --> UserAction{User Action}

    UserAction -->|Approve| CheckChain{Correct Chain?}
    UserAction -->|Reject| ShowRejected[Show Rejection Message]
    UserAction -->|Timeout| ShowTimeout[Connection Timeout]

    CheckChain -->|Yes| CreateUser[Create/Find User]
    CheckChain -->|No| PromptSwitch[Prompt Chain Switch]

    PromptSwitch --> SwitchAttempt{Switch Chain}
    SwitchAttempt -->|Success| CreateUser
    SwitchAttempt -->|Fail| ShowChainError[Show Chain Error]

    CreateUser --> BackendCheck{Backend Available?}
    BackendCheck -->|Yes| Connected[Connected Successfully]
    BackendCheck -->|No| ShowBackendError[Backend Error]

    ShowInstall --> Retry{User Retry?}
    ShowRejected --> Retry
    ShowTimeout --> Retry
    ShowChainError --> Retry
    ShowBackendError --> Retry

    Retry -->|Yes| Start
    Retry -->|No| End[Give Up]

    Connected --> End

    style Connected fill:#e1ffe1
    style End fill:#ffe1e1
```

**Error Messages:**
- **No Provider**: "Please install MetaMask to continue"
- **User Rejected**: "Connection rejected. Please try again."
- **Wrong Chain**: "Please switch to Ethereum Sepolia or Monad Testnet"
- **Backend Error**: "Server unavailable. Please try again later."
- **Timeout**: "Connection timed out. Please refresh and try again."

### 6.2 NFT Creation Errors

```mermaid
flowchart TD
    Start[Start Creation] --> ValidateForm{Form Valid?}

    ValidateForm -->|No| ShowValidation[Show Validation Errors]
    ValidateForm -->|Yes| CheckWallet{Wallet Connected?}

    CheckWallet -->|No| ShowConnect[Prompt Connection]
    CheckWallet -->|Yes| StartAI[Start AI Generation]

    StartAI --> AIRequest{AI Request}

    AIRequest -->|Gemini Fails| FallbackGemini[Use Fallback]
    AIRequest -->|OpenAI Fails| FallbackImage[Use Placeholder]
    AIRequest -->|IPFS Fails| UseDirectURL[Use Direct URL]
    AIRequest -->|Success| Metadata[Create Metadata]

    FallbackGemini --> Metadata
    FallbackImage --> Metadata
    UseDirectURL --> Metadata

    Metadata --> CheckDelegation{Has Delegation?}

    CheckDelegation -->|Yes| GaslessMint[Gasless Mint]
    CheckDelegation -->|No| BackendMint[Backend Mint]

    GaslessMint --> BundlerCheck{Bundler Response}
    BundlerCheck -->|Success| WaitReceipt[Wait for Receipt]
    BundlerCheck -->|Fail| ShowGaslessError[Gasless Error]

    WaitReceipt --> ReceiptCheck{Receipt Received?}
    ReceiptCheck -->|Yes| Success[NFT Created!]
    ReceiptCheck -->|Timeout| ShowTimeout[Transaction Timeout]

    BackendMint --> BackendCheck{Backend Response}
    BackendCheck -->|Success| PollStatus[Poll Status]
    BackendCheck -->|Fail| ShowBackendError[Backend Error]

    PollStatus --> StatusCheck{Status Updated?}
    StatusCheck -->|Completed| Success
    StatusCheck -->|Failed| ShowMintError[Minting Failed]
    StatusCheck -->|Timeout| ShowPollTimeout[Status Timeout]

    ShowValidation --> Retry{User Retry?}
    ShowConnect --> Retry
    ShowGaslessError --> Retry
    ShowTimeout --> Retry
    ShowBackendError --> Retry
    ShowMintError --> Retry
    ShowPollTimeout --> Retry

    Retry -->|Yes| Start
    Retry -->|No| End[Cancelled]

    Success --> End

    style Success fill:#e1ffe1
    style End fill:#ffe1e1
```

**Recovery Strategies:**
- **AI Failure**: Retry with simplified prompt or use fallback
- **IPFS Failure**: Continue with direct URLs, retry IPFS later
- **Gasless Failure**: Fallback to backend minting
- **Backend Failure**: Queue request for later processing
- **Timeout**: Allow manual refresh or auto-retry

### 6.3 API Error Handling

```typescript
// apiService error handling pattern
async request<T>(endpoint: string, options: RequestInit): Promise<T> {
  try {
    const response = await fetch(url, { ...options, headers });
    const data = await response.json();

    if (!response.ok) {
      // HTTP error
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    return data;
  } catch (error) {
    // Network error, timeout, or parse error
    console.error(`API request failed: ${endpoint}`, error);

    if (error.message.includes('Failed to fetch')) {
      throw new Error('Network error. Please check your connection.');
    }

    if (error.message.includes('timeout')) {
      throw new Error('Request timed out. Please try again.');
    }

    throw error;
  }
}
```

---

## 7. Authentication Flow

### 7.1 Privy Authentication

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Privy
    participant Backend
    participant MongoDB

    Note over User,MongoDB: Initial Authentication

    User->>Frontend: Visit ChainWeave AI
    Frontend->>Privy: Initialize SDK
    Privy->>Privy: Check session

    alt Has Session
        Privy-->>Frontend: Restore session
        Frontend->>Frontend: Load wallet state
        Frontend-->>User: Auto-connect
    else No Session
        User->>Frontend: Click Connect
        Frontend->>Privy: login()
        Privy->>User: Show login modal

        alt Email/Social
            User->>Privy: Choose method
            Privy->>Privy: Authenticate
            Privy->>Privy: Create embedded wallet
            Privy-->>Frontend: {user, wallet}
        else External Wallet
            User->>Privy: Choose MetaMask
            Privy->>MetaMask: Request connection
            MetaMask->>User: Approve?
            User->>MetaMask: Approve
            MetaMask-->>Privy: Wallet address
            Privy-->>Frontend: {user, wallet}
        end

        Frontend->>Backend: POST /auth/wallet/connect
        Note over Backend: {<br/>  walletAddress: "0x..."<br/>}

        Backend->>MongoDB: findOneOrCreate user
        alt User Exists
            MongoDB-->>Backend: Existing user
        else New User
            Backend->>MongoDB: Create user document
            MongoDB-->>Backend: New user
        end

        Backend->>Backend: Generate JWT
        Note over Backend: Payload:<br/>- userId<br/>- walletAddress<br/>- exp: 7 days

        Backend-->>Frontend: {<br/>  success: true,<br/>  token: "jwt...",<br/>  user: {...}<br/>}

        Frontend->>Frontend: Store token
        Note over Frontend: localStorage:<br/>"chainweave_auth_token"

        Frontend->>Frontend: Set API auth header
        Frontend-->>User: Connected!
    end

    Note over User,MongoDB: Subsequent Requests

    User->>Frontend: Navigate to dashboard
    Frontend->>Backend: GET /requests/me
    Note over Backend: Authorization:<br/>Bearer {token}

    Backend->>Backend: Verify JWT

    alt Valid Token
        Backend->>MongoDB: Fetch user data
        MongoDB-->>Backend: User & NFTs
        Backend-->>Frontend: {success: true, data}
        Frontend-->>User: Show dashboard
    else Invalid/Expired
        Backend-->>Frontend: 401 Unauthorized
        Frontend->>Frontend: Clear token
        Frontend->>User: Show login modal
    end
```

### 7.2 JWT Token Structure

```json
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "userId": "6789abc...",
    "walletAddress": "0x1234...5678",
    "iat": 1704067200,
    "exp": 1704672000
  },
  "signature": "..."
}
```

**Token Lifecycle:**
- **Issued**: On successful wallet connection
- **Stored**: localStorage (`chainweave_auth_token`)
- **Sent**: Authorization header on all API requests
- **Validated**: Backend verifies signature & expiry
- **Refreshed**: Auto-refresh before expiry (not yet implemented)
- **Cleared**: On logout or token invalidation

---

## 8. Data Flow Diagrams

### 8.1 NFT Data Flow (Gasless)

```mermaid
graph TB
    User[User Input: Prompt]
    User --> Form[Create NFT Form]

    Form --> Validate{Validate}
    Validate --> Backend[Backend API]

    Backend --> Gemini[Gemini AI]
    Backend --> OpenAI[OpenAI DALL-E]
    Backend --> IPFS[IPFS/Pinata]

    Gemini --> Enhanced[Enhanced Prompt]
    OpenAI --> Image[Generated Image]

    Image --> IPFS
    IPFS --> ImageCID[Image CID]

    Enhanced --> Metadata[NFT Metadata]
    ImageCID --> Metadata

    Metadata --> IPFS
    IPFS --> MetaCID[Metadata CID]

    MetaCID --> TokenURI[Token URI: ipfs://...]
    TokenURI --> SmartAccount[Smart Account]

    SmartAccount --> Delegation[Delegation Framework]
    Delegation --> Bundler[Bundler]
    Bundler --> Paymaster[Paymaster]

    Paymaster --> Blockchain[Blockchain]
    Blockchain --> Contract[ChainWeaveNFT]

    Contract --> Mint[Mint NFT]
    Mint --> Event[NFTMinted Event]

    Event --> Envio[Envio Indexer]
    Envio --> EnvioDB[(Envio DB)]

    Event --> TxHash[Transaction Hash]
    TxHash --> MongoDB[(MongoDB)]
    MetaCID --> MongoDB
    ImageCID --> MongoDB

    MongoDB --> Frontend[Frontend]
    EnvioDB --> Frontend
    Frontend --> Display[User Dashboard]

    style User fill:#ffe1e1
    style Gemini fill:#e1ffe1
    style OpenAI fill:#e1f5ff
    style IPFS fill:#ffe1f5
    style Blockchain fill:#e1e1ff
    style Display fill:#ffe1e1
```

### 8.2 User NFT Collection Data Sources

```mermaid
graph LR
    User[User Wallet] --> Query[Collection Query]

    Query --> Backend[Backend API]
    Backend --> MongoDB[(MongoDB)]

    MongoDB --> DBNFTs[Database NFTs]

    DBNFTs --> Merge{Merge Data}

    Query -.Optional.-> Envio[Envio Indexer]
    Envio -.-> EnvioDB[(Indexed Data)]
    EnvioDB -.-> BlockchainNFTs[Blockchain NFTs]

    BlockchainNFTs -.-> Merge

    Merge --> Enriched[Enriched NFT Data]

    Enriched --> IPFS[IPFS Gateway]
    IPFS --> Images[Load Images]
    IPFS --> Meta[Load Metadata]

    Images --> Display[NFT Gallery]
    Meta --> Display
    Enriched --> Display

    Display --> UserView[User View]

    style MongoDB fill:#e1e1ff
    style EnvioDB fill:#ffe1e1
    style IPFS fill:#ffe1f5
    style Display fill:#e1ffe1
```

**Data Sources:**
1. **MongoDB (Primary)**:
   - AI generation data
   - User metadata
   - Likes & views
   - Creation timestamps
   - Transaction hashes

2. **Envio (Optional)**:
   - On-chain verification
   - Current owner
   - Transfer history
   - Token existence proof

3. **IPFS (Content)**:
   - Images
   - Metadata JSON
   - Immutable storage

---

## 9. API Call Sequences

### 9.1 Create NFT (Full Sequence)

```
Frontend                Backend                 AI Services            Blockchain
   |                       |                          |                     |
   |--POST /ai/generate--->|                          |                     |
   |                       |--generateContent()----->|                     |
   |                       |<----enhanced prompt-----|                     |
   |                       |--images.generate()----->|                     |
   |                       |<----image URL-----------|                     |
   |                       |--upload to IPFS-------->|                     |
   |                       |<----CID-----------------|                     |
   |                       |--generateContent()----->|                     |
   |                       |<----name & desc---------|                     |
   |                       |--upload metadata------->|                     |
   |                       |<----metadata CID--------|                     |
   |<--{imageUrl, URI}-----|                          |                     |
   |                       |                          |                     |
   |--mintWithDelegation()->|                         |                     |
   |                       |                          |--sendUserOp()----->|
   |                       |                          |<--userOpHash-------|
   |                       |                          |--waitForReceipt-->|
   |                       |                          |<--receipt----------|
   |<--txHash--------------|                          |                     |
   |                       |                          |                     |
```

### 9.2 View Collection (Full Sequence)

```
Frontend                Backend                 MongoDB                IPFS
   |                       |                       |                     |
   |--GET /collection----->|                       |                     |
   |                       |--verify JWT---------->|                     |
   |                       |--find NFTs---------->|                     |
   |                       |<--NFT docs[]---------|                     |
   |<--{nfts[]}------------|                       |                     |
   |                       |                       |                     |
   |--Load Image 1---------|                       |                     |
   |-----------------------------GET ipfs://QmAbc---------------------->|
   |<-------------------------------Image binary-----------------------|
   |                       |                       |                     |
   |--Load Image 2---------|                       |                     |
   |-----------------------------GET ipfs://QmDef---------------------->|
   |<-------------------------------Image binary-----------------------|
   |                       |                       |                     |
   |--POST /like/{id}----->|                       |                     |
   |                       |--update likes-------->|                     |
   |                       |<--updated doc---------|                     |
   |<--{liked: true}-------|                       |                     |
   |                       |                       |                     |
```

### 9.3 Authentication (Full Sequence)

```
Frontend                Backend                 MongoDB                Privy
   |                       |                       |                     |
   |--privy.login()--------|                       |                     |
   |-------------------------------------------------------auth-------->|
   |<------------------------------------------------------session------|
   |                       |                       |                     |
   |--POST /auth/connect-->|                       |                     |
   |                       |--findOrCreate user--->|                     |
   |                       |<--user doc-----------|                     |
   |                       |--generate JWT-------->|                     |
   |<--{token}-------------|                       |                     |
   |                       |                       |                     |
   |--store token--------->localStorage                                 |
   |                       |                       |                     |
   |--GET /requests/me---->|                       |                     |
   | (Auth: Bearer token)  |                       |                     |
   |                       |--verify JWT---------->|                     |
   |                       |--find requests------->|                     |
   |                       |<--request docs[]-----|                     |
   |<--{requests[]}--------|                       |                     |
   |                       |                       |                     |
```

---

## 10. Advanced Features

### 10.1 Delegation Permission Model

```mermaid
graph TB
    User[User's EOA Wallet]
    User --> SA[Smart Account]

    SA --> Delegation[Delegation Object]

    Delegation --> Scope[Permission Scope]
    Delegation --> Validity[Time Validity]
    Delegation --> Signature[Cryptographic Signature]

    Scope --> FunctionCall[Function Call Scope]
    FunctionCall --> Target[Target Contract]
    FunctionCall --> Selector[Function Selector]

    Target --> NFTContract[ChainWeaveNFT]
    Selector --> MintFunction[mintNFT signature]

    Validity --> Start[Start Time]
    Validity --> End[End Time: +7 days]

    Signature --> Verify{Verify on Redeem}

    Verify -->|Valid| Execute[Execute Mint]
    Verify -->|Invalid| Reject[Reject Transaction]

    Execute --> Paymaster[Paymaster Sponsors Gas]
    Paymaster --> Blockchain[Transaction Confirmed]

    style SA fill:#e1ffe1
    style Delegation fill:#ffe1e1
    style Execute fill:#e1f5ff
```

**Delegation Structure:**
```typescript
{
  from: "0xSmartAccount...",  // Delegator
  to: "0xSmartAccount...",    // Delegate (can be same)
  scope: {
    type: 'functionCall',
    targets: ["0xNFTContract..."],
    selectors: ["0x12345678"]  // mintNFT selector
  },
  authority: "0x0000...",  // ROOT_AUTHORITY
  signature: "0xabc..."    // EIP-712 signature
}
```

### 10.2 Gasless Transaction Flow (Technical)

```mermaid
sequenceDiagram
    participant User
    participant SA as Smart Account
    participant DT as Delegation Toolkit
    participant Bundler
    participant PM as Paymaster
    participant EP as EntryPoint (0x5FF...f21)
    participant NFT as ChainWeaveNFT

    User->>SA: Initiate mint (no gas needed!)
    SA->>DT: Create execution

    Note over DT: Encode mintNFT call:<br/>- recipient<br/>- tokenURI

    DT->>DT: Wrap in redeemDelegations
    DT->>SA: Execution calldata

    SA->>Bundler: sendUserOperation()

    Note over Bundler: UserOp struct:<br/>- sender: SmartAccount<br/>- callData: redeemDelegations<br/>- signature: delegation proof<br/>- maxFeePerGas: 1<br/>- maxPriorityFeePerGas: 1

    Bundler->>PM: getPaymasterData(userOp)

    PM->>PM: Validate delegation
    PM->>PM: Check permissions
    PM->>PM: Check validity

    alt Valid Delegation
        PM-->>Bundler: Paymaster data + signature
        Note over PM: Agrees to sponsor gas
    else Invalid
        PM-->>Bundler: Reject
        Bundler-->>SA: Error
        SA-->>User: Transaction failed
    end

    Bundler->>Bundler: Bundle UserOps
    Bundler->>EP: handleOps([userOp])

    EP->>EP: Validate UserOp
    EP->>SA: validateUserOp()
    SA-->>EP: Valid

    EP->>PM: validatePaymasterUserOp()
    PM-->>EP: Valid (will pay)

    EP->>SA: Execute call
    SA->>SA: redeemDelegations()
    SA->>SA: Validate delegation signature
    SA->>SA: Check scope permissions

    SA->>NFT: mintNFT(recipient, tokenURI)
    NFT->>NFT: _safeMint()
    NFT->>NFT: Emit NFTMinted event
    NFT-->>SA: Success

    SA-->>EP: Execution complete

    EP->>PM: postOp() - Pay gas
    PM->>PM: Deduct from balance
    PM-->>EP: Paid

    EP-->>Bundler: UserOp receipt
    Bundler-->>SA: Transaction hash
    SA-->>User: Success! NFT minted (0 gas paid)

    rect rgb(230, 255, 230)
        Note over User,NFT: Result:<br/>✅ NFT minted on-chain<br/>✅ User paid 0 gas<br/>✅ Paymaster sponsored fees<br/>✅ Verifiable transaction
    end
```

**ERC-4337 Components:**
- **UserOperation**: Transaction-like structure for Smart Accounts
- **EntryPoint**: Canonical contract handling all UserOps (0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789)
- **Bundler**: Off-chain service bundling UserOps into Ethereum transactions
- **Paymaster**: Contract sponsoring gas fees for valid operations
- **Smart Account**: User's account abstraction wallet

### 10.3 Cross-Chain Architecture

```mermaid
graph TB
    User[User]
    User --> Frontend[Frontend]

    Frontend --> ChainSelect{Select Chain}

    ChainSelect --> Sepolia[Ethereum Sepolia]
    ChainSelect --> Monad[Monad Testnet]

    Sepolia --> SepoliaRPC[Sepolia RPC]
    Monad --> MonadRPC[Monad RPC]

    SepoliaRPC --> SepoliaNFT[ChainWeaveNFT<br/>0xBc0E...CE]
    MonadRPC --> MonadNFT[ChainWeaveNFT<br/>0x8D84...67]

    SepoliaNFT --> EnvioSepolia[Envio Indexer<br/>Chain 11155111]
    MonadNFT --> EnvioMonad[Envio Indexer<br/>Chain 10143]

    EnvioSepolia --> EnvioDB[(Envio DB)]
    EnvioMonad --> EnvioDB

    Frontend --> Backend[Backend API]
    Backend --> MongoDB[(MongoDB)]

    MongoDB --> AllChains[Multi-chain Data]
    EnvioDB --> AllChains

    AllChains --> Display[Unified Display]
    Display --> User

    style Sepolia fill:#e1e1ff
    style Monad fill:#ffe1f5
    style EnvioDB fill:#e1ffe1
    style MongoDB fill:#ffe1e1
```

**Chain-Specific Data:**
- Sepolia:
  - Chain ID: 11155111
  - Explorer: etherscan.io/sepolia
  - RPC: sepolia.drpc.org
  - Contract: 0xBc0E4fAdcfD447D084C2EC66D5265d7F714eDdCE

- Monad:
  - Chain ID: 10143
  - Explorer: monadexplorer.com/testnet
  - RPC: testnet-rpc.monad.xyz
  - Contract: 0x8D845bAb6cCaE67f0F60453e4e736d48D925f167

---

## 11. System Architecture Overview

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        UI[User Interface]
        Privy[Privy SDK]
        SmartAccountLib[Delegation Toolkit]
        WagmiLib[Wagmi/Viem]
    end

    subgraph "Backend (Node.js/Express)"
        API[REST API]
        Auth[Authentication]
        AIService[AI Service]
        BlockchainService[Blockchain Service]
        IPFSService[IPFS Service]
    end

    subgraph "External Services"
        Gemini[Google Gemini]
        OpenAI[OpenAI DALL-E]
        Pinata[Pinata IPFS]
    end

    subgraph "Blockchain Infrastructure"
        Bundler[ERC-4337 Bundler]
        Paymaster[Paymaster]
        Sepolia[Ethereum Sepolia]
        Monad[Monad Testnet]
    end

    subgraph "Data Layer"
        MongoDB[(MongoDB)]
        EnvioIndexer[Envio Indexer]
        EnvioDB[(Envio DB)]
    end

    UI --> Privy
    UI --> SmartAccountLib
    UI --> WagmiLib
    UI --> API

    Privy --> Auth
    SmartAccountLib --> Bundler
    WagmiLib --> Sepolia
    WagmiLib --> Monad

    API --> Auth
    API --> AIService
    API --> BlockchainService

    AIService --> Gemini
    AIService --> OpenAI
    AIService --> Pinata

    BlockchainService --> Sepolia
    BlockchainService --> Monad

    Auth --> MongoDB
    AIService --> MongoDB

    Bundler --> Paymaster
    Paymaster --> Sepolia
    Paymaster --> Monad

    Sepolia --> EnvioIndexer
    Monad --> EnvioIndexer
    EnvioIndexer --> EnvioDB

    style UI fill:#e1ffe1
    style API fill:#ffe1e1
    style Gemini fill:#e1f5ff
    style Bundler fill:#ffe1f5
    style MongoDB fill:#e1e1ff
```

---

## 12. Key Insights & Best Practices

### 12.1 Gasless vs Traditional Minting

| Aspect | Gasless (Delegation) | Traditional (Backend) |
|--------|---------------------|----------------------|
| **Transaction Type** | Real blockchain transaction | Database record (may or may not mint) |
| **Verification** | Block explorer verifiable | Not verifiable on-chain |
| **User Experience** | Instant feedback, 0 gas | Wait for backend processing |
| **Cost** | Free (sponsored) | Requires backend wallet gas |
| **Reliability** | Depends on bundler/paymaster | Depends on backend availability |
| **Recommended** | ✅ Yes - for production | ❌ No - for development only |

### 12.2 Error Recovery Strategies

**AI Generation Failures:**
1. Retry with simplified prompt
2. Use fallback image service
3. Generate placeholder artwork
4. Allow user to upload custom image

**Blockchain Failures:**
1. Check delegation validity
2. Verify Smart Account deployment
3. Retry with increased gas
4. Fallback to backend minting
5. Queue for manual processing

**IPFS Failures:**
1. Continue with direct URLs
2. Retry IPFS upload in background
3. Use multiple IPFS gateways
4. Cache locally before upload

### 12.3 Performance Optimizations

**Frontend:**
- Lazy load NFT images
- Implement virtual scrolling for large collections
- Cache API responses with React Query
- Prefetch likely user actions

**Backend:**
- Batch process pending requests
- Implement request queuing
- Use MongoDB indexes effectively
- Cache frequently accessed data

**Blockchain:**
- Reuse Smart Account across sessions
- Cache delegation for 7-day validity
- Batch multiple mints in single UserOp (future)
- Monitor gas prices for optimal timing

### 12.4 Security Considerations

**Delegation Security:**
- Time-limited (7 days max)
- Function-scoped (only mintNFT)
- Target-scoped (only ChainWeaveNFT contract)
- Signature verification on every redemption

**API Security:**
- JWT authentication on all protected routes
- Rate limiting on expensive operations
- Input validation and sanitization
- CORS configuration for trusted origins

**Smart Contract Security:**
- Access control on minting functions
- Reentrancy guards
- Safe transfer checks
- Event emission for all state changes

---

## 13. Troubleshooting Guide

### Common Issues & Solutions

**Issue: "Smart Account not initialized"**
- Cause: MetaMask not connected
- Solution: Ensure MetaMask is installed and connected
- Check: `window.ethereum` available

**Issue: "Delegation failed"**
- Cause: User rejected signature request
- Solution: Explain benefits, retry signature
- Check: Delegation validity period

**Issue: "Transaction timeout"**
- Cause: Network congestion or bundler issue
- Solution: Increase timeout, retry transaction
- Check: Bundler status and paymaster balance

**Issue: "IPFS upload failed"**
- Cause: Pinata API rate limit or network issue
- Solution: Continue with direct URL, retry later
- Check: Pinata API key validity

**Issue: "NFT not appearing in collection"**
- Cause: Indexer lag or database sync delay
- Solution: Wait 30 seconds, refresh page
- Check: Transaction confirmed on block explorer

---

## 14. Future Enhancements

### Planned Features

1. **Batch Minting**
   - Mint multiple NFTs in single UserOperation
   - Reduced overall gas costs
   - Better UX for bulk operations

2. **Cross-Chain Transfers**
   - Transfer NFTs between supported chains
   - Use LayerZero or similar messaging protocol
   - Maintain NFT metadata across chains

3. **Advanced Delegation**
   - Session keys for mobile apps
   - Per-user spending limits
   - Revocable delegations

4. **AI Improvements**
   - Style transfer capabilities
   - Custom AI model training
   - Community prompt templates

5. **Social Features**
   - NFT marketplace
   - User profiles
   - Collection sharing
   - Comments and ratings

---

## 15. Conclusion

ChainWeave AI implements a sophisticated flow architecture combining:
- **Modern Web3 Authentication** via Privy
- **Gasless Transactions** via MetaMask Delegation Framework
- **AI-Powered Generation** via Google Gemini + OpenAI
- **Cross-Chain Support** via multi-network smart contracts
- **Real-time Indexing** via Envio

The gasless NFT minting flow is the crown jewel, providing users with a seamless experience where they can create and mint NFTs without needing any cryptocurrency for gas fees, while still producing verifiable on-chain transactions.

All flows are designed with error handling, retry logic, and graceful degradation to ensure the best possible user experience even when individual components fail.

---

**Document Version**: 1.0
**Last Updated**: January 2025
**Maintained By**: ChainWeave AI Team
