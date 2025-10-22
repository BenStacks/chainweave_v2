"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Download, Heart, Share2, RefreshCw, Trash2, Plus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet"
import { apiService } from "@/services/api"
import { useToast } from "@/hooks/use-toast"

interface GeneratedImage {
  _id: string
  prompt: string
  style: string
  imageUrl: string
  createdAt: string
  likes: number
  liked?: boolean
  status: string
}

export function GeneratedGallery() {
  const [images, setImages] = useState<GeneratedImage[]>([])
  const [loading, setLoading] = useState(true)
  const { wallet } = usePrivyWallet()
  const { toast } = useToast()

  useEffect(() => {
    fetchGeneratedImages()
  }, [wallet])

  const fetchGeneratedImages = async () => {
    if (!wallet?.address) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      
      // Check if we have an auth token
      apiService.loadAuthToken()
      
      // Use authenticated endpoint to get user's own NFT collection
      const response = await apiService.nft.getUserCollection()
      
      // Transform NFT data to match GeneratedImage interface
      const transformedImages = response.data?.nfts
        ?.filter((nft: any) => nft.prompt) // Only show NFTs that were AI-generated
        ?.map((nft: any) => ({
          _id: nft._id,
          prompt: nft.prompt || 'AI Generated',
          style: nft.attributes?.style || 'Digital Art',
          imageUrl: nft.imageUrl,
          createdAt: nft.createdAt,
          likes: nft.likes || 0,
          liked: false,
          status: 'completed'
        })) || []

      setImages(transformedImages)
    } catch (error) {
      console.error('Error fetching generated images:', error)
      
      // If user profile is private or authentication is needed, show empty state
      if (error instanceof Error && (error.message.includes('private') || error.message.includes('403') || error.message.includes('Forbidden'))) {
        setImages([])
        toast({
          title: "Authentication Required",
          description: "Please reconnect your wallet to authenticate and view your generated images.",
          variant: "default"
        })
      } else {
        toast({
          title: "Error",
          description: "Failed to load generated images",
          variant: "destructive"
        })
        setImages([])
      }
    } finally {
      setLoading(false)
    }
  }

  const toggleLike = async (id: string) => {
    try {
      const img = images.find(img => img._id === id)
      if (!img) return

      // For now, just update local state since we don't have a like endpoint
      setImages(images.map(image => 
        image._id === id ? { ...image, liked: !image.liked, likes: image.liked ? image.likes - 1 : image.likes + 1 } : image
      ))
      toast({
        title: "Success",
        description: img.liked ? "Removed from favorites" : "Added to favorites"
      })
    } catch (error) {
      console.error('Error toggling like:', error)
      toast({
        title: "Error",
        description: "Failed to update favorite status",
        variant: "destructive"
      })
    }
  }

  const deleteImage = async (id: string) => {
    try {
      // Note: You might want to add a delete endpoint to your backend
      // For now, we'll just remove it from the local state
      setImages(images.filter(img => img._id !== id))
      toast({
        title: "Success",
        description: "Image removed from gallery"
      })
    } catch (error) {
      console.error('Error deleting image:', error)
      toast({
        title: "Error",
        description: "Failed to delete image",
        variant: "destructive"
      })
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="space-y-6"
    >
      {/* Gallery Header */}
      <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Generated Gallery</span>
            <Badge variant="outline" className="text-primary border-primary/20">
              {images.length} Generated
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Your AI-generated artworks will appear here. You can save, edit, or mint them as NFTs.
          </p>
        </CardContent>
      </Card>

      {/* Generated Images Grid */}
      <div className="space-y-4">
        {images.length === 0 ? (
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎨</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">No artworks yet</h3>
              <p className="text-muted-foreground">
                Generate your first AI artwork to see it here
              </p>
            </CardContent>
          </Card>
        ) : (
          images.map((image, index) => (
            <motion.div
              key={image._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="border-primary/20 bg-card/80 backdrop-blur-sm hover:shadow-lg transition-all duration-300 group">
                <CardContent className="p-4">
                  <div className="flex space-x-4">
                    {/* Image Preview */}
                    <div className="w-20 h-20 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 rounded-lg flex items-center justify-center border border-primary/20 flex-shrink-0">
                      {image.imageUrl ? (
                        <img 
                          src={image.imageUrl} 
                          alt={image.prompt}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-2xl">🎨</span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-sm truncate">{image.prompt}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {image.style}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(image.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Download className="w-4 h-4 mr-2" />
                              Download
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Share2 className="w-4 h-4 mr-2" />
                              Share
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Plus className="w-4 h-4 mr-2" />
                              Create NFT
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => deleteImage(image._id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => toggleLike(image._id)}
                        >
                          <Heart 
                            className={`w-3 h-3 mr-1 ${
                              image.liked ? 'fill-red-500 text-red-500' : ''
                            }`} 
                          />
                          {image.liked ? 'Liked' : 'Like'}
                        </Button>

                        <Button variant="outline" size="sm" className="h-7 px-3 text-xs">
                          <Download className="w-3 h-3 mr-1" />
                          Save
                        </Button>

                        <Button size="sm" className="h-7 px-3 text-xs">
                          <Plus className="w-3 h-3 mr-1" />
                          Mint NFT
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Generation Tips */}
      <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg">💡 Generation Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-sm space-y-1">
            <p><strong>Be specific:</strong> Include details about colors, composition, and mood</p>
            <p><strong>Use styles:</strong> Mention art styles like "cyberpunk", "minimalist", or "watercolor"</p>
            <p><strong>Add context:</strong> Describe the setting, lighting, and atmosphere</p>
            <p><strong>Experiment:</strong> Try different creativity levels for unique results</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
