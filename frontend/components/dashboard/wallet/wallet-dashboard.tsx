"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
  Wallet, 
  Copy, 
  ExternalLink, 
  Plus, 
  Trash2, 
  Shield, 
  Activity, 
  Send, 
  ArrowDownToLine, 
  TrendingUp,
  Download,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Clock
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { WalletConnector } from "@/components/wallet/WalletConnector"
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet"
import { SUPPORTED_CHAINS } from "@/constants/web3"

// Mock data for demo - in real app this would come from API/blockchain
const recentTransactions = [
  {
    id: 1,
    type: "mint",
    hash: "0x1a2b3c4d5e6f7890abcdef1234567890fedcba09",
    amount: "+1 NFT",
    usdAmount: "$45.00",
    timestamp: "2 minutes ago",
    status: "confirmed",
    network: "ZetaChain"
  },
  {
    id: 2,
    type: "transfer",
    hash: "0x2b3c4d5e6f7890abcdef1234567890fedcba09aa",
    amount: "-0.01 ZETA",
    usdAmount: "-$0.15",
    timestamp: "1 hour ago", 
    status: "confirmed",
    network: "ZetaChain"
  },
  {
    id: 3,
    type: "mint",
    hash: "0x3c4d5e6f7890abcdef1234567890fedcba09aabb",
    amount: "+1 NFT",
    usdAmount: "$32.50",
    timestamp: "3 hours ago",
    status: "pending",
    network: "Ethereum"
  }
]

export function WalletDashboard() {
  const { wallet, currentChain, isSupportedChain, switchChain } = usePrivyWallet()
  const [selectedNetwork, setSelectedNetwork] = useState("all")
  const [autoConnect, setAutoConnect] = useState(true)
  const [showTestnets, setShowTestnets] = useState(true)

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    // You could add a toast notification here
  }

  // If wallet not connected, show connector
  if (!wallet.isConnected) {
    return (
      <div className="space-y-6">
        <WalletConnector />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="wallets">Wallets</TabsTrigger>
          <TabsTrigger value="networks">Networks</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-5 h-5" />
                    Connected Wallet
                  </div>
                  <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                    Connected
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Your primary wallet for ChainWeave AI operations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Address</p>
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-sm">{formatAddress(wallet.address || '')}</p>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => copyToClipboard(wallet.address || '')}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a 
                      href={`${currentChain?.explorerUrl?.replace('/tx/', '/address/')}${wallet.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      Explorer
                    </a>
                  </Button>
                </div>

                {currentChain && (
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Network</p>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: currentChain.colorHex }}
                        />
                        <p className="text-sm font-medium">{currentChain.name}</p>
                        {isSupportedChain ? (
                          <Badge variant="secondary" className="text-xs">Supported</Badge>
                        ) : (
                          <Badge variant="destructive" className="text-xs">Unsupported</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {!isSupportedChain && (
                  <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5" />
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Network Not Supported</p>
                        <p className="text-xs text-muted-foreground">
                          Switch to a supported network to use ChainWeave AI features
                        </p>
                        <Button size="sm" onClick={() => switchChain(7001)}>
                          Switch to ZetaChain
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">3</p>
                    <p className="text-sm text-muted-foreground">NFTs Created</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-emerald-500/10 rounded-lg">
                    <Activity className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">12</p>
                    <p className="text-sm text-muted-foreground">Transactions</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Shield className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">5</p>
                    <p className="text-sm text-muted-foreground">Networks</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Wallets Tab - Current Implementation */}
        <TabsContent value="wallets" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Connected Wallet</CardTitle>
                    <CardDescription>Your current wallet connection</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-primary/20 rounded-lg bg-card/50">
                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarFallback>W</AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                      <p className="font-medium">Current Wallet</p>
                      <p className="text-sm text-muted-foreground font-mono">
                        {formatAddress(wallet.address || '')}
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">Primary</Badge>
                        <Badge variant="outline" className="text-xs">
                          {currentChain?.name}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm">
                      <Copy className="w-4 h-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem>View on Explorer</DropdownMenuItem>
                        <DropdownMenuItem>Copy Address</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          Disconnect
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Networks Tab */}
        <TabsContent value="networks" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Supported Networks</CardTitle>
                <CardDescription>Blockchain networks available for NFT creation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {SUPPORTED_CHAINS.map((network) => (
                  <div key={network.chainId} className="flex items-center justify-between p-4 border border-primary/10 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className={`w-4 h-4 rounded-full`} style={{ backgroundColor: network.colorHex }} />
                      <div>
                        <p className="font-medium">{network.name}</p>
                        <p className="text-sm text-muted-foreground">Chain ID: {network.chainId}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={wallet.chainId === network.chainId ? "default" : "outline"}>
                        {wallet.chainId === network.chainId ? "Active" : "Available"}
                      </Badge>
                      {wallet.chainId !== network.chainId && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => switchChain(network.chainId)}
                        >
                          Switch
                        </Button>
                      )}
                    </div>
                  </div>
                ))}

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Network Settings</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Auto-connect to preferred network</Label>
                        <p className="text-sm text-muted-foreground">
                          Automatically connect to ZetaChain when available
                        </p>
                      </div>
                      <Switch checked={autoConnect} onCheckedChange={setAutoConnect} />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Show testnets</Label>
                        <p className="text-sm text-muted-foreground">
                          Display testnet networks in the interface
                        </p>
                      </div>
                      <Switch checked={showTestnets} onCheckedChange={setShowTestnets} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Transactions</CardTitle>
                    <CardDescription>Your latest blockchain interactions</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Networks</SelectItem>
                        <SelectItem value="zetachain">ZetaChain</SelectItem>
                        <SelectItem value="ethereum">Ethereum</SelectItem>
                        <SelectItem value="polygon">Polygon</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentTransactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 border border-primary/10 rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`p-2 rounded-lg ${
                          transaction.status === 'confirmed' 
                            ? 'bg-emerald-500/10' 
                            : transaction.status === 'pending'
                            ? 'bg-yellow-500/10'
                            : 'bg-red-500/10'
                        }`}>
                          {transaction.status === 'confirmed' ? (
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                          ) : transaction.status === 'pending' ? (
                            <Clock className="w-4 h-4 text-yellow-500" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium capitalize">{transaction.type}</p>
                            <Badge variant="outline" className="text-xs">{transaction.network}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground font-mono">
                            {formatAddress(transaction.hash)}
                          </p>
                          <p className="text-xs text-muted-foreground">{transaction.timestamp}</p>
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className={`font-medium ${
                          transaction.amount.startsWith('+') ? 'text-emerald-600' : 'text-red-600'
                        }`}>
                          {transaction.amount}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {transaction.usdAmount}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
