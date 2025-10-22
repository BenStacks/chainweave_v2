"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Heart, Eye, Share2, Download, Filter, Search, Grid3X3, List, ChevronDown, Loader2, ExternalLink } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { useToast } from "@/hooks/use-toast"
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet"
import { apiService } from "@/services/api"
import { BackendNFTMetadata } from "@/types/web3"
import Image from "next/image"

interface Collection {
  _id: string
  name: string
  description: string
  creator: string
  creatorAddress: string
  nfts: string[]
  featuredImage?: string
  public: boolean
  createdAt: string
  updatedAt: string
}

const categories = ["All", "Art", "Photography", "Gaming", "Music", "Sports", "Utility", "Virtual Worlds", "Other"]
const chains = ["All Chains", "Ethereum Sepolia", "Monad Testnet"]
const sortOptions = ["Recent", "Most Liked", "Most Viewed", "Alphabetical"]

export default function GalleryPage() {
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid")
  const [selectedCategory, setSelectedCategory] = React.useState("All")
  const [selectedChain, setSelectedChain] = React.useState("All Chains")
  const [sortBy, setSortBy] = React.useState("Recent")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedNFT, setSelectedNFT] = React.useState<BackendNFTMetadata | null>(null)
  const [nfts, setNfts] = React.useState<BackendNFTMetadata[]>([])
  const [collections, setCollections] = React.useState<Collection[]>([])
  const [loading, setLoading] = React.useState(true)
  const [liking, setLiking] = React.useState<string | null>(null)
  const [page, setPage] = React.useState(1)
  const [hasMore, setHasMore] = React.useState(true)
  
  const { wallet } = usePrivyWallet()
  const { toast } = useToast()

  // Fetch NFTs from backend
  const fetchNFTs = React.useCallback(async (reset = false) => {
    try {
      setLoading(true)
      const currentPage = reset ? 1 : page
      
      const response = await apiService.nft.getAllNFTs({
        page: currentPage,
        limit: 12,
        category: selectedCategory === "All" ? undefined : selectedCategory,
        search: searchQuery || undefined,
        sortBy: sortBy.toLowerCase().replace(/[^a-z]/g, ''),
        minted: true // Only show minted NFTs in gallery
      })

      if (response.success && response.data) {
        const newNFTs = (response.data.nfts || []) as unknown as BackendNFTMetadata[]
        setNfts(reset ? newNFTs : [...nfts, ...newNFTs])
        setHasMore(newNFTs.length === 12)
        if (reset) setPage(2)
        else setPage(currentPage + 1)
      }
    } catch (error) {
      console.error('Error fetching NFTs:', error)
      toast({
        title: "Error",
        description: "Failed to load NFTs. Please try again.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [page, selectedCategory, searchQuery, sortBy, nfts, toast])

  // Fetch collections
  const fetchCollections = React.useCallback(async () => {
    try {
      const response = await apiService.collections.getAllCollections({
        page: 1,
        limit: 6,
        public: true
      })

      if (response.success && response.data) {
        setCollections(response.data.collections || [])
      }
    } catch (error) {
      console.error('Error fetching collections:', error)
    }
  }, [])

  // Handle NFT like/unlike
  const handleLike = async (nftId: string) => {
    if (!wallet.isConnected) {
      toast({
        title: "Connect Wallet",
        description: "Please connect your wallet to like NFTs.",
        variant: "destructive"
      })
      return
    }

    try {
      setLiking(nftId)
      const response = await apiService.nft.toggleLike(nftId)
      
      if (response.success) {
        // Update local state
        setNfts(prevNfts => 
          prevNfts.map(nft => 
            nft._id === nftId 
              ? { 
                  ...nft, 
                  likes: response.data?.liked 
                    ? [...nft.likes, wallet.address!]
                    : nft.likes.filter(addr => addr !== wallet.address)
                }
              : nft
          )
        )
        
        toast({
          title: response.data?.liked ? "Liked!" : "Unliked!",
          description: response.data?.liked ? "Added to your favorites" : "Removed from favorites"
        })
      }
    } catch (error) {
      console.error('Error toggling like:', error)
      toast({
        title: "Error",
        description: "Failed to update like status. Please try again.",
        variant: "destructive"
      })
    } finally {
      setLiking(null)
    }
  }

  // Handle NFT view increment
  const handleView = async (nftId: string) => {
    try {
      await apiService.nft.incrementViews(nftId)
      // Update local state
      setNfts(prevNfts => 
        prevNfts.map(nft => 
          nft._id === nftId 
            ? { ...nft, views: nft.views + 1 }
            : nft
        )
      )
    } catch (error) {
      console.error('Error incrementing views:', error)
    }
  }

  // Initial load
  React.useEffect(() => {
    fetchNFTs(true)
    fetchCollections()
  }, [selectedCategory, searchQuery, sortBy])

  // Debounced search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== "") {
        fetchNFTs(true)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const filteredNFTs = React.useMemo(() => {
    let filtered = nfts.filter(nft => {
      const matchesChain = selectedChain === "All Chains" || nft.chain === selectedChain
      return matchesChain
    })

    return filtered
  }, [nfts, selectedChain])

  const isLiked = (nft: BackendNFTMetadata) => {
    return wallet.isConnected && wallet.address && nft.likes.includes(wallet.address)
  }

  const NFTCard = ({ nft, index }: { nft: BackendNFTMetadata; index: number }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={viewMode === "grid" ? "" : "flex"}
    >
      <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 bg-card border">
        <div className={`relative ${viewMode === "grid" ? "aspect-square" : "w-48 h-48 flex-shrink-0"}`}>
          {nft.imageUrl ? (
            <Image
              src={nft.imageUrl}
              alt={nft.title}
              fill
              className="object-cover rounded-t-lg"
              onError={(e) => {
                e.currentTarget.src = "/api/placeholder/400/400"
              }}
            />
          ) : (
            <div className="w-full h-full bg-muted rounded-t-lg flex items-center justify-center">
              <div className="text-6xl">🎨</div>
            </div>
          )}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-4">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setSelectedNFT(nft)
                    handleView(nft._id)
                  }}
                  className="opacity-90 hover:opacity-100"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  View
                </Button>
              </DialogTrigger>
            </Dialog>
            <Button 
              size="sm" 
              variant="secondary" 
              className="opacity-90 hover:opacity-100"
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
            {nft.metadataUrl && (
              <Button
                size="sm"
                variant="secondary"
                className="opacity-90 hover:opacity-100"
                onClick={() => window.open(nft.metadataUrl, '_blank')}
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
            )}
          </div>
          <Badge 
            variant="secondary" 
            className="absolute top-2 right-2 bg-background/80"
          >
            {nft.chain}
          </Badge>
          {nft.minted && (
            <Badge 
              variant="default" 
              className="absolute top-2 left-2 bg-green-500/80"
            >
              Minted
            </Badge>
          )}
        </div>
        <CardContent className={`p-4 ${viewMode === "list" ? "flex-1" : ""}`}>
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-lg truncate">{nft.title}</h3>
            <Badge variant="outline" className="ml-2 text-xs">
              {nft.category}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            by {nft.creator}
          </p>
          {viewMode === "list" && (
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
              {nft.description}
            </p>
          )}
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1">
              {nft.tags.slice(0, 2).map((tag, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
            <div className="flex items-center space-x-3 text-sm text-muted-foreground">
              <Button
                variant="ghost"
                size="sm"
                className={`p-1 h-auto ${isLiked(nft) ? 'text-red-500' : ''}`}
                onClick={(e) => {
                  e.stopPropagation()
                  handleLike(nft._id)
                }}
                disabled={liking === nft._id}
              >
                {liking === nft._id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Heart className={`w-4 h-4 ${isLiked(nft) ? 'fill-current' : ''}`} />
                )}
                <span className="ml-1">{nft.likes.length}</span>
              </Button>
              <div className="flex items-center space-x-1">
                <Eye className="w-4 h-4" />
                <span>{nft.views}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <Badge variant="secondary" className="mb-4">
              Gallery
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
              Discover Amazing NFTs
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Explore a curated collection of AI-generated NFTs created by artists from around the world. 
              Each piece is unique and minted across multiple blockchain networks.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="pb-12 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-8"
          >
            <h2 className="text-3xl font-bold mb-4">Featured Collections</h2>
            <p className="text-muted-foreground">Curated collections from our community</p>
          </motion.div>

          {collections.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {collections.slice(0, 3).map((collection, index) => (
                <motion.div
                  key={collection._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 bg-card border">
                    <div className="relative aspect-square">
                      {collection.featuredImage ? (
                        <Image
                          src={collection.featuredImage}
                          alt={collection.name}
                          fill
                          className="object-cover rounded-t-lg"
                        />
                      ) : (
                        <div className="w-full h-full bg-muted rounded-t-lg flex items-center justify-center">
                          <div className="text-6xl">📁</div>
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg mb-2">{collection.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {collection.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          by {collection.creator}
                        </span>
                        <Badge variant="outline">
                          {collection.nfts.length} NFTs
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {loading && filteredNFTs.length === 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="aspect-square bg-muted animate-pulse" />
                  <CardContent className="p-4">
                    <div className="h-4 bg-muted rounded animate-pulse mb-2" />
                    <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!loading && filteredNFTs.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              <h3 className="col-span-full text-2xl font-bold mb-4">Latest Artwork</h3>
              {filteredNFTs.slice(0, 3).map((nft, index) => (
                <NFTCard key={nft._id} nft={nft} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Gallery Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {/* Filters and Controls */}
            <div className="mb-8 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <h2 className="text-3xl font-bold">All Artwork</h2>
                <div className="flex items-center space-x-2">
                  <Button
                    variant={viewMode === "grid" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search NFTs, creators..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedChain} onValueChange={setSelectedChain}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Blockchain" />
                  </SelectTrigger>
                  <SelectContent>
                    {chains.map((chain) => (
                      <SelectItem key={chain} value={chain}>
                        {chain}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="text-sm text-muted-foreground">
                Showing {filteredNFTs.length} results
                {loading && " (loading...)"}
              </div>
            </div>

            {/* NFT Grid/List */}
            {loading && filteredNFTs.length === 0 ? (
              <div className={viewMode === "grid" 
                ? "grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
                : "space-y-4"
              }>
                {[...Array(8)].map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className="aspect-square bg-muted animate-pulse" />
                    <CardContent className="p-4">
                      <div className="h-4 bg-muted rounded animate-pulse mb-2" />
                      <div className="h-3 bg-muted rounded animate-pulse w-2/3 mb-2" />
                      <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <>
                <div className={viewMode === "grid" 
                  ? "grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
                  : "space-y-4"
                }>
                  {filteredNFTs.map((nft, index) => (
                    <NFTCard key={nft._id} nft={nft} index={index} />
                  ))}
                </div>

                {/* Load More Button */}
                {hasMore && !loading && (
                  <div className="text-center mt-8">
                    <Button
                      onClick={() => fetchNFTs(false)}
                      disabled={loading}
                      className="min-w-32"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        'Load More'
                      )}
                    </Button>
                  </div>
                )}
              </>
            )}

            {!loading && filteredNFTs.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold mb-2">No NFTs found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search criteria or browse all categories.
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* NFT Detail Modal */}
      <Dialog open={!!selectedNFT} onOpenChange={() => setSelectedNFT(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedNFT && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedNFT.title}</DialogTitle>
                <DialogDescription>
                  by {selectedNFT.creator} • {selectedNFT.chain}
                  {selectedNFT.minted && (
                    <Badge variant="default" className="ml-2 bg-green-500">
                      Minted
                    </Badge>
                  )}
                </DialogDescription>
              </DialogHeader>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                  {selectedNFT.imageUrl ? (
                    <Image
                      src={selectedNFT.imageUrl}
                      alt={selectedNFT.title}
                      width={500}
                      height={500}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-8xl">🎨</div>
                    </div>
                  )}
                </div>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Description</h3>
                    <p className="text-muted-foreground">{selectedNFT.description}</p>
                  </div>
                  
                  {selectedNFT.prompt && (
                    <div>
                      <h3 className="font-semibold mb-2">AI Prompt</h3>
                      <p className="text-sm text-muted-foreground bg-muted p-3 rounded">
                        {selectedNFT.prompt}
                      </p>
                    </div>
                  )}

                  {selectedNFT.tags.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2">Tags</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedNFT.tags.map((tag, i) => (
                          <Badge key={i} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center space-x-6">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`${isLiked(selectedNFT) ? 'text-red-500' : ''}`}
                      onClick={() => handleLike(selectedNFT._id)}
                      disabled={liking === selectedNFT._id}
                    >
                      {liking === selectedNFT._id ? (
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                      ) : (
                        <Heart className={`w-5 h-5 mr-2 ${isLiked(selectedNFT) ? 'fill-current' : ''}`} />
                      )}
                      {selectedNFT.likes.length} likes
                    </Button>
                    <div className="flex items-center space-x-2">
                      <Eye className="w-5 h-5 text-blue-500" />
                      <span>{selectedNFT.views} views</span>
                    </div>
                  </div>

                  {selectedNFT.minted && selectedNFT.tokenId && (
                    <div className="border-t pt-4">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Token ID:</span>
                          <span className="font-mono">{selectedNFT.tokenId}</span>
                        </div>
                        {selectedNFT.contractAddress && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Contract:</span>
                            <span className="font-mono text-xs">
                              {selectedNFT.contractAddress.slice(0, 6)}...{selectedNFT.contractAddress.slice(-4)}
                            </span>
                          </div>
                        )}
                        {selectedNFT.transactionHash && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Transaction:</span>
                            <Button
                              variant="link"
                              size="sm"
                              className="p-0 h-auto text-xs"
                              onClick={() => {
                                const explorerUrl = selectedNFT.chain === 'Ethereum Sepolia'
                                  ? `https://sepolia.etherscan.io/tx/${selectedNFT.transactionHash}`
                                  : selectedNFT.chain === 'Monad Testnet'
                                  ? `https://explorer.testnet.monad.xyz/tx/${selectedNFT.transactionHash}`
                                  : `#`
                                window.open(explorerUrl, '_blank')
                              }}
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              View on Explorer
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="border-t pt-4">
                    <div className="flex space-x-3">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          if (navigator.share) {
                            navigator.share({
                              title: selectedNFT.title,
                              text: selectedNFT.description,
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
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </Button>
                      {selectedNFT.metadataUrl && (
                        <Button
                          variant="outline"
                          onClick={() => window.open(selectedNFT.metadataUrl, '_blank')}
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Metadata
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      </div>
      <Footer />
    </>
  )
}
