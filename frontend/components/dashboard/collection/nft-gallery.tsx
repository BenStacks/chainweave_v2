"use client"

import { motion } from "framer-motion"
import { MoreHorizontal, Eye, Share2, Download, Heart, Loader2 } from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet"
import { apiService } from "@/services/api"
import { useToast } from "@/hooks/use-toast"
import React from "react"
import type { BackendNFTMetadata } from "@/types/web3"
import Image from "next/image"

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "minted":
    case "completed":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
    case "listed":
    case "processing":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400"
    case "sold":
    case "ai_completed":
      return "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400"
    case "pending":
      return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400"
    case "failed":
      return "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
    default:
      return "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400"
  }
}

const getRarityColor = (category: string) => {
  switch (category?.toLowerCase()) {
    case "art":
      return "text-purple-500"
    case "gaming":
      return "text-emerald-500"
    case "photography":
      return "text-blue-500"
    case "music":
      return "text-orange-500"
    case "sports":
      return "text-red-500"
    default:
      return "text-gray-500"
  }
}

export default function NFTGallery() {
  const { wallet } = usePrivyWallet()
  const [nfts, setNfts] = React.useState<BackendNFTMetadata[]>([])
  const [selectedNft, setSelectedNft] = React.useState<BackendNFTMetadata | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [liking, setLiking] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const { toast } = useToast()

    const fetchNFTs = async () => {
    if (!wallet.address) return
    
    try {
      setIsLoading(true)
      setError(null)
      
      // Get user's NFT collection directly
      const response = await apiService.nft.getUserCollection()
      console.log('Fetched user collection:', response)
      
      if (response.success && response.data?.nfts) {
        // Type assertion to convert API response to BackendNFTMetadata[]
        setNfts(response.data.nfts as unknown as BackendNFTMetadata[])
      } else {
        setNfts([])
      }
    } catch (err) {
      console.error('Error fetching NFTs:', err)
      setError('Failed to load NFTs')
      toast({
        title: "Error",
        description: "Failed to load NFTs",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  React.useEffect(() => {
    fetchNFTs();
  }, [wallet.address]);

    const handleLike = async (nftId: string) => {
    if (!wallet.address) {
      toast({
        title: "Connect Wallet",
        description: "Please connect your wallet to like NFTs",
        variant: "destructive",
      })
      return
    }

    try {
      setLiking(nftId)
      const response = await apiService.nft.toggleLike(nftId);
      
      if (response.success) {
        setNfts(prev => prev.map(nft => 
          nft._id === nftId 
            ? {
                ...nft, 
                likes: wallet.address && nft.likes.includes(wallet.address)
                    ? nft.likes.filter(addr => addr !== wallet.address)
                    : wallet.address ? [...nft.likes, wallet.address] : nft.likes
              }
            : nft
        ))
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to like NFT",
        variant: "destructive",
      })
    } finally {
      setLiking(null)
    }
  }

  const isLiked = (nft: BackendNFTMetadata) => {
    return wallet.address && nft.likes.includes(wallet.address);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="border-0 bg-card/50">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>My NFT Collection</span>
            <Link href="/dashboard/collection">
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, index) => (
                <Card key={index} className="overflow-hidden border border-border/50">
                  <div className="aspect-square bg-muted animate-pulse" />
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                      <div className="h-3 bg-muted rounded animate-pulse w-full" />
                      <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : nfts.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎨</div>
              <h3 className="text-lg font-semibold mb-2">No NFTs yet</h3>
              <p className="text-muted-foreground mb-4">
                {wallet.isConnected ? "Create your first AI-generated NFT!" : "Connect your wallet to see your collection"}
              </p>
              {wallet.isConnected && (
                <Link href="/dashboard/create">
                  <Button>Create Your First NFT</Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {nfts.map((nft, index) => (
                <motion.div
                  key={nft._id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="group"
                >
                  <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border border-border/50 hover:border-primary/20">
                    <div className="relative">
                      {/* NFT Image */}
                      <div className="aspect-square">
                        {nft.imageUrl ? (
                          <Image
                            src={nft.imageUrl}
                            alt={nft.title}
                            fill
                            className="object-cover"
                            onError={(e) => {
                              e.currentTarget.src = "/api/placeholder/300/300"
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
                              <span className="text-2xl">🎨</span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Overlay on hover */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-2">
                        <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          className="h-8 w-8 p-0"
                          onClick={() => {
                            if (navigator.share) {
                              navigator.share({
                                title: nft.title,
                                text: nft.description,
                                url: window.location.href
                              })
                            } else {
                              navigator.clipboard.writeText(window.location.href)
                              toast({
                                title: "Link copied!",
                                description: "Share link copied to clipboard"
                              })
                            }
                          }}
                        >
                          <Share2 className="w-4 h-4" />
                        </Button>
                        {nft.imageUrl && (
                          <Button 
                            size="sm" 
                            variant="secondary" 
                            className="h-8 w-8 p-0"
                            onClick={() => {
                              const link = document.createElement('a');
                              link.href = nft.imageUrl;
                              link.download = `${nft.title}.png`;
                              link.click();
                            }}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        )}
                      </div>

                      {/* Status Badge */}
                      <Badge 
                        className={`absolute top-2 left-2 ${getStatusColor(nft.minted ? 'minted' : 'pending')}`}
                      >
                        {nft.minted ? 'Minted' : 'Pending'}
                      </Badge>

                      {/* More Actions */}
                      <div className="absolute top-2 right-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="secondary" 
                              size="sm" 
                              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            {nft.metadataUrl && (
                              <DropdownMenuItem
                                onClick={() => window.open(nft.metadataUrl, '_blank')}
                              >
                                View Metadata
                              </DropdownMenuItem>
                            )}
                            {nft.transactionHash && (
                              <DropdownMenuItem
                                onClick={() => {
                                  // Determine chain ID from chain name
                                  let explorerUrl = '';
                                  if (nft.chain?.toLowerCase().includes('sepolia')) {
                                    explorerUrl = `https://sepolia.etherscan.io/tx/${nft.transactionHash}`;
                                  } else if (nft.chain?.toLowerCase().includes('monad')) {
                                    explorerUrl = `https://explorer.testnet.monad.xyz/tx/${nft.transactionHash}`;
                                  } else {
                                    // Default to sepolia
                                    explorerUrl = `https://sepolia.etherscan.io/tx/${nft.transactionHash}`;
                                  }
                                  window.open(explorerUrl, '_blank');
                                }}
                              >
                                View on Explorer
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {/* Title and Category */}
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm truncate">{nft.title}</h3>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {nft.description}
                            </p>
                          </div>
                          <Badge variant="outline" className={`ml-2 text-xs ${getRarityColor(nft.category)}`}>
                            {nft.category}
                          </Badge>
                        </div>

                        {/* Token ID and Stats */}
                        <div className="flex items-center justify-between">
                          <div className="font-semibold text-sm">
                            {nft.tokenId ? `#${nft.tokenId}` : 'Pending Mint'}
                          </div>
                          <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                            <Button
                              variant="ghost"
                              size="sm"
                              className={`p-0 h-auto ${isLiked(nft) ? 'text-red-500' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleLike(nft._id);
                              }}
                              disabled={liking === nft._id}
                            >
                              {liking === nft._id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Heart className={`w-3 h-3 ${isLiked(nft) ? 'fill-current' : ''}`} />
                              )}
                              <span className="ml-1">{nft.likes.length}</span>
                            </Button>
                            <div className="flex items-center space-x-1">
                              <Eye className="w-3 h-3" />
                              <span>{nft.views}</span>
                            </div>
                          </div>
                        </div>

                        {/* Chain */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                            <span className="text-xs text-muted-foreground">{nft.chain}</span>
                          </div>
                          <Link href={`/gallery`}>
                            <Button variant="outline" size="sm" className="h-7 text-xs">
                              View Details
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
