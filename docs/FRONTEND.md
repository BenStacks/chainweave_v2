# ChainWeave AI - Frontend Documentation

## Overview

The ChainWeave AI frontend is built with **Next.js 14** using the App Router, TypeScript, and modern React patterns. It provides a seamless user experience for AI NFT generation with gasless minting via MetaMask Delegation.

## Tech Stack

- **Framework**: Next.js 14.0+ (App Router)
- **Language**: TypeScript 5.0+
- **Styling**: Tailwind CSS 3.3+ + Radix UI
- **Web3**: Ethers.js v6, Privy SDK
- **Animation**: Framer Motion
- **State Management**: React Context API + Hooks
- **API Client**: Fetch API with custom service layer

## Project Structure

```
frontend/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Landing page
│   ├── dashboard/               # Dashboard section
│   │   ├── layout.tsx          # Dashboard layout
│   │   ├── page.tsx            # Dashboard home
│   │   ├── create/             # NFT creation
│   │   │   └── page.tsx
│   │   ├── collection/         # User's NFT collection
│   │   │   └── page.tsx
│   │   └── gallery/            # Public gallery
│   │       └── page.tsx
│   └── globals.css             # Global styles
│
├── components/                  # React components
│   ├── ui/                     # Base UI components (Radix)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   └── ...
│   │
│   ├── dashboard/              # Dashboard components
│   │   ├── layout/
│   │   │   └── dashboard-layout.tsx
│   │   ├── creation/
│   │   │   ├── create-nft-form.tsx
│   │   │   ├── ai-generator-form.tsx
│   │   │   ├── nft-preview.tsx
│   │   │   └── generated-gallery.tsx
│   │   ├── collection/
│   │   │   ├── collection-grid.tsx
│   │   │   └── nft-gallery.tsx
│   │   ├── analytics/
│   │   │   └── analytics-overview.tsx
│   │   └── overview/
│   │       ├── stats-cards.tsx
│   │       └── recent-activity.tsx
│   │
│   ├── wallet/                 # Wallet components
│   │   ├── WalletButton.tsx
│   │   └── WalletConnector.tsx
│   │
│   ├── landing/                # Landing page
│   │   ├── hero-section.tsx
│   │   ├── features-section.tsx
│   │   └── ...
│   │
│   └── auth/                   # Authentication
│       └── ProtectedRoute.tsx
│
├── src/
│   ├── hooks/                  # Custom React hooks
│   │   ├── usePrivyWallet.ts        # Privy wallet hook
│   │   ├── useSmartAccount.v2.ts    # Smart account hook
│   │   ├── useDelegation.v2.ts      # Delegation hook
│   │   └── useAuth.ts               # Auth hook
│   │
│   ├── providers/              # Context providers
│   │   ├── PrivyProvider.tsx        # Privy setup
│   │   ├── SmartAccountProvider.tsx # Smart account context
│   │   └── AuthProvider.tsx         # Auth context
│   │
│   └── config/
│       └── bundler.ts          # Bundler configuration
│
├── services/                   # API service layer
│   └── api.ts                 # Backend API client
│
├── constants/                  # Configuration constants
│   └── web3.ts                # Chain configs, ABIs
│
├── types/                      # TypeScript type definitions
│   └── index.ts
│
├── public/                     # Static assets
│   └── ...
│
└── package.json
```

## Core Components

### 1. App Router Pages

#### Root Layout ([app/layout.tsx](../frontend/app/layout.tsx))

```tsx
import { PrivyProvider } from '@/src/providers/PrivyProvider'
import { SmartAccountProvider } from '@/src/providers/SmartAccountProvider'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <PrivyProvider>
          <SmartAccountProvider>
            {children}
          </SmartAccountProvider>
        </PrivyProvider>
      </body>
    </html>
  )
}
```

**Purpose**: Wraps entire app with necessary providers

**Key Features**:
- Privy authentication provider
- Smart account context
- Global styles
- Font loading

---

#### Landing Page ([app/page.tsx](../frontend/app/page.tsx))

```tsx
export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CTASection />
    </>
  )
}
```

**Sections**:
- **Hero**: Main value proposition with CTA
- **Features**: Key platform features
- **How It Works**: Step-by-step guide
- **CTA**: Final call to action

---

#### Dashboard Layout ([app/dashboard/layout.tsx](../frontend/app/dashboard/page.tsx))

```tsx
export default function DashboardLayout({ children }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        {children}
      </DashboardLayout>
    </ProtectedRoute>
  )
}
```

**Features**:
- Protected route (wallet required)
- Sidebar navigation
- Wallet status display
- Smart account status

---

#### Create NFT Page ([app/dashboard/create/page.tsx](../frontend/app/dashboard/create/page.tsx))

Main NFT creation interface with:
- AI prompt input
- Style selection
- Gasless minting toggle
- Real-time preview
- Transaction status

---

### 2. Key React Components

#### CreateNFTForm ([components/dashboard/creation/create-nft-form.tsx](../frontend/components/dashboard/creation/create-nft-form.tsx))

**Purpose**: Complete NFT creation flow

**State Management**:
```tsx
const [prompt, setPrompt] = useState("")
const [selectedStyle, setSelectedStyle] = useState("")
const [selectedChain, setSelectedChain] = useState("10143") // Monad
const [nftName, setNftName] = useState("")
const [nftDescription, setNftDescription] = useState("")
const [useGasless, setUseGasless] = useState(true)
const [isCreating, setIsCreating] = useState(false)
const [generatedImage, setGeneratedImage] = useState<string | null>(null)
const [transactionHash, setTransactionHash] = useState<string | null>(null)
```

**Creation Steps**:
```tsx
const [steps, setSteps] = useState<CreationStep[]>([
  { id: 'generate', title: 'AI Generation', status: 'pending' },
  { id: 'metadata', title: 'Metadata Creation', status: 'pending' },
  { id: 'mint', title: 'Blockchain Mint', status: 'pending' },
  { id: 'complete', title: 'Complete', status: 'pending' }
])
```

**Flow**:
```mermaid
graph TD
    A[User Input] --> B[Validate Form]
    B --> C[Call Backend AI API]
    C --> D[Display Generated Image]
    D --> E{Gasless Enabled?}
    E -->|Yes| F[MetaMask Delegation Mint]
    E -->|No| G[Backend Mint Request]
    F --> H[Display Transaction Hash]
    G --> I[Poll for Status]
    I --> H
    H --> J[Show Success UI]
```

**Key Features**:
- Multi-step creation wizard
- Progress tracking with visual feedback
- Gasless vs traditional minting toggle
- Real-time transaction monitoring
- Explorer link generation
- Error handling with retry

---

#### CollectionGrid ([components/dashboard/collection/collection-grid.tsx](../frontend/components/dashboard/collection/collection-grid.tsx))

**Purpose**: Display user's NFT collection

**Data Fetching**:
```tsx
useEffect(() => {
  const fetchNFTs = async () => {
    const response = await apiService.nft.getUserCollection()
    if (response.success && response.data?.nfts) {
      setNfts(response.data.nfts)
    }
    setLoading(false)
  }

  if (wallet.address) {
    fetchNFTs()
  }
}, [wallet.address])
```

**Features**:
- Grid layout with responsive design
- NFT cards with metadata
- Like/unlike functionality
- Transaction hash display
- Chain-specific explorer links
- Loading and empty states

**Like Functionality**:
```tsx
const handleLike = async (nftId: string) => {
  const response = await apiService.nft.toggleLike(nftId)

  if (response.success) {
    setNfts(prevNfts =>
      prevNfts.map(nft =>
        nft._id === nftId
          ? { ...nft, isLiked: !nft.isLiked }
          : nft
      )
    )
  }
}
```

---

#### WalletConnector ([components/wallet/WalletConnector.tsx](../frontend/components/wallet/WalletConnector.tsx))

**Purpose**: Handle wallet connections

**Integration with Privy**:
```tsx
const { login, logout, authenticated } = usePrivy()
const { wallet } = usePrivyWallet()
const { smartAccount, hasDelegation } = useSmartAccountContext()

return (
  <>
    {authenticated ? (
      <WalletInfo
        address={wallet.address}
        smartAccount={smartAccount}
        hasDelegation={hasDelegation}
        onDisconnect={logout}
      />
    ) : (
      <Button onClick={login}>
        Connect Wallet
      </Button>
    )}
  </>
)
```

---

### 3. Custom Hooks

#### usePrivyWallet ([src/hooks/usePrivyWallet.ts](../frontend/src/hooks/usePrivyWallet.ts))

**Purpose**: Simplified Privy wallet access

```tsx
export function usePrivyWallet() {
  const { user, authenticated } = usePrivy()
  const { wallets } = useWallets()

  const wallet = wallets[0] // Primary wallet

  return {
    wallet: {
      address: wallet?.address,
      chainId: wallet?.chainId,
      isConnected: authenticated && !!wallet,
    },
    isSupportedChain: SUPPORTED_CHAINS.some(
      chain => chain.chainId === wallet?.chainId
    ),
  }
}
```

**Returns**:
- `wallet.address`: User's wallet address
- `wallet.chainId`: Current chain ID
- `wallet.isConnected`: Connection status
- `isSupportedChain`: Whether on supported network

---

#### useSmartAccount.v2 ([src/hooks/useSmartAccount.v2.ts](../frontend/src/hooks/useSmartAccount.v2.ts))

**Purpose**: Smart account and delegation management

```tsx
export function useSmartAccount() {
  const [smartAccount, setSmartAccount] = useState<string | null>(null)
  const [hasDelegation, setHasDelegation] = useState(false)
  const { wallet } = usePrivyWallet()

  // Create or retrieve smart account
  const setupSmartAccount = async () => {
    const account = await createSmartAccount(wallet.address)
    setSmartAccount(account)
    return account
  }

  // Check delegation status
  const checkDelegation = async () => {
    const delegated = await isDelegationActive(smartAccount)
    setHasDelegation(delegated)
    return delegated
  }

  // Mint NFT with gasless delegation
  const mintNFTWithDelegation = async ({
    recipientAddress,
    tokenUri,
    chainId,
  }) => {
    // Prepare transaction
    const contract = getContract(chainId)
    const tx = await contract.populateTransaction.mintNFT(
      recipientAddress,
      tokenUri
    )

    // Execute via smart account (gasless)
    const receipt = await executeWithDelegation(tx)
    return receipt.transactionHash
  }

  return {
    smartAccount,
    hasDelegation,
    setupSmartAccount,
    checkDelegation,
    mintNFTWithDelegation,
  }
}
```

**Key Methods**:
- `setupSmartAccount()`: Create/retrieve smart account
- `checkDelegation()`: Check if delegation is active
- `mintNFTWithDelegation()`: Execute gasless mint

---

#### useDelegation.v2 ([src/hooks/useDelegation.v2.ts](../frontend/src/hooks/useDelegation.v2.ts))

**Purpose**: MetaMask Delegation (ERC-7710) management

```tsx
export function useDelegation() {
  const [delegationSigned, setDelegationSigned] = useState(false)

  // Request delegation from user
  const requestDelegation = async (smartAccountAddress: string) => {
    // MetaMask delegation signature
    const delegation = await window.ethereum.request({
      method: 'wallet_grantDelegation',
      params: [{
        delegatee: smartAccountAddress,
        expiry: Math.floor(Date.now() / 1000) + 86400 * 30, // 30 days
      }],
    })

    setDelegationSigned(true)
    return delegation
  }

  return {
    delegationSigned,
    requestDelegation,
  }
}
```

---

### 4. Context Providers

#### SmartAccountProvider ([src/providers/SmartAccountProvider.tsx](../frontend/src/providers/SmartAccountProvider.tsx))

**Purpose**: Global smart account state

```tsx
interface SmartAccountContextType {
  smartAccount: string | null
  hasDelegation: boolean
  isSettingUp: boolean
  setupSmartAccount: () => Promise<void>
  mintNFTWithDelegation: (params: MintParams) => Promise<string>
}

export function SmartAccountProvider({ children }) {
  const [smartAccount, setSmartAccount] = useState<string | null>(null)
  const [hasDelegation, setHasDelegation] = useState(false)
  const { wallet } = usePrivyWallet()

  // Auto-setup on wallet connection
  useEffect(() => {
    if (wallet.isConnected && !smartAccount) {
      setupSmartAccount()
    }
  }, [wallet.isConnected])

  const value = {
    smartAccount,
    hasDelegation,
    setupSmartAccount,
    mintNFTWithDelegation,
  }

  return (
    <SmartAccountContext.Provider value={value}>
      {children}
    </SmartAccountContext.Provider>
  )
}
```

---

### 5. API Service Layer

#### API Client ([services/api.ts](../frontend/services/api.ts))

**Purpose**: Centralized backend API communication

```tsx
class APIService {
  private baseURL: string

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'
  }

  // Generic request method
  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<APIResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Request failed')
    }

    return data
  }

  // AI Generation
  generateAI = async (params: AIGenerationParams) => {
    return this.request('/generate', {
      method: 'POST',
      body: JSON.stringify(params),
    })
  }

  // NFT Operations
  nft = {
    // Create NFT request (backend minting)
    create: async (params: CreateNFTParams) => {
      return this.request('/requests', {
        method: 'POST',
        body: JSON.stringify(params),
      })
    },

    // Get user's collection
    getUserCollection: async () => {
      return this.request(`/requests/user/${address}`)
    },

    // Like/unlike NFT
    toggleLike: async (nftId: string) => {
      return this.request(`/requests/${nftId}/like`, {
        method: 'POST',
      })
    },

    // Get NFT by ID
    getRequestById: async (requestId: string) => {
      return this.request(`/requests/id/${requestId}`)
    },

    // Process pending requests
    processPendingRequests: async () => {
      return this.request('/requests/process', {
        method: 'POST',
      })
    },
  }
}

export const apiService = new APIService()
```

---

## Component Flow Diagrams

### NFT Creation Flow

```mermaid
graph TD
    A[CreateNFTForm] --> B{Form Valid?}
    B -->|No| C[Show Validation Error]
    B -->|Yes| D[Call apiService.generateAI]

    D --> E[Backend AI Generation]
    E --> F[Display Generated Image]

    F --> G{User Clicks Mint}
    G --> H{Gasless Enabled?}

    H -->|Yes| I[mintNFTWithDelegation]
    I --> J[Smart Account Execute]
    J --> K[Get Transaction Hash]

    H -->|No| L[apiService.nft.create]
    L --> M[Poll for Status]
    M --> N{Hash Available?}
    N -->|Yes| K
    N -->|No| M

    K --> O[Display Success UI]
    O --> P[Show Explorer Link]
```

### Wallet Connection Flow

```mermaid
sequenceDiagram
    participant User
    participant WalletButton
    participant Privy
    participant SmartAccountProvider
    participant MetaMask

    User->>WalletButton: Click "Connect"
    WalletButton->>Privy: login()
    Privy->>MetaMask: Request connection
    MetaMask->>User: Approve?
    User->>MetaMask: Approve
    MetaMask-->>Privy: Wallet connected
    Privy-->>WalletButton: authenticated = true

    WalletButton->>SmartAccountProvider: Auto-trigger setup
    SmartAccountProvider->>SmartAccountProvider: setupSmartAccount()
    SmartAccountProvider->>MetaMask: Request delegation
    MetaMask->>User: Sign delegation?
    User->>MetaMask: Sign
    MetaMask-->>SmartAccountProvider: Delegation signed
    SmartAccountProvider-->>WalletButton: hasDelegation = true
    WalletButton->>User: Show "Ready to Mint"
```

---

## Styling System

### Tailwind Configuration

```js
// tailwind.config.ts
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        // ... more colors
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
```

### Design System

**Colors**:
- Primary: Purple/Blue gradient
- Success: Emerald green
- Error: Red
- Warning: Amber

**Typography**:
- Font: Inter (system fallback)
- Headings: Bold, large
- Body: Regular, readable

**Spacing**:
- Base unit: 4px (0.25rem)
- Common: 4, 8, 12, 16, 24, 32, 48, 64

---

## State Management

### Context Architecture

```
PrivyProvider (Authentication)
└── SmartAccountProvider (Smart Account & Delegation)
    └── App Components
        ├── Dashboard
        ├── Create
        └── Collection
```

### Local State

Components use local state for:
- Form inputs
- UI toggles
- Loading states
- Error messages

### Global State

Context providers for:
- Wallet connection
- Smart account address
- Delegation status
- User authentication

---

## Performance Optimizations

### Code Splitting

```tsx
// Dynamic imports for heavy components
const NFTGallery = dynamic(() => import('./NFTGallery'), {
  loading: () => <Skeleton />,
})
```

### Image Optimization

```tsx
import Image from 'next/image'

<Image
  src={imageUrl}
  alt="NFT"
  width={500}
  height={500}
  priority={false}
  loading="lazy"
/>
```

### Memoization

```tsx
const expensiveCalculation = useMemo(() => {
  return calculateRarity(nft.attributes)
}, [nft.attributes])

const handleAction = useCallback(() => {
  doSomething()
}, [dependencies])
```

---

## Testing Strategy

### Component Testing

```tsx
import { render, screen } from '@testing-library/react'
import { CreateNFTForm } from './create-nft-form'

test('renders form correctly', () => {
  render(<CreateNFTForm />)
  expect(screen.getByLabelText('Prompt')).toBeInTheDocument()
})
```

### Integration Testing

```tsx
test('complete NFT creation flow', async () => {
  const { user } = render(<CreateNFTForm />)

  await user.type(screen.getByLabelText('Prompt'), 'A cool dragon')
  await user.click(screen.getByText('Generate'))

  await waitFor(() => {
    expect(screen.getByText('Mint NFT')).toBeInTheDocument()
  })
})
```

---

## Build and Deployment

### Development

```bash
npm run dev        # Start dev server on http://localhost:3000
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run ESLint
```

### Environment Variables

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_PRIVY_APP_ID=clp...
NEXT_PUBLIC_NFT_CONTRACT_MONAD=0x...
NEXT_PUBLIC_NFT_CONTRACT_SEPOLIA=0x...
NEXT_PUBLIC_DEFAULT_CHAIN_ID=10143
```

### Production Build

```bash
# Build optimized production bundle
npm run build

# Outputs:
# - .next/static/ - Static assets
# - .next/server/ - Server-side code
# - public/ - Public assets
```

### Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

---

## Troubleshooting

### Common Issues

**Issue**: Wallet not connecting
**Solution**: Check Privy configuration and API keys

**Issue**: Smart account not found
**Solution**: Ensure user has signed delegation

**Issue**: Transaction hash pending
**Solution**: Use gasless minting for real on-chain transactions

**Issue**: CORS errors
**Solution**: Update backend CORS settings

---

## Next Steps

- **[Backend Documentation](./BACKEND.md)** - Backend API details
- **[Architecture](./ARCHITECTURE.md)** - System architecture
- **[User Flows](./FLOWS.md)** - Complete user journeys
