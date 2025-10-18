"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, Palette, Zap, Image as ImageIcon, Loader2, Sparkles, AlertCircle, CheckCircle, ExternalLink } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useWeb3 } from "@/contexts/Web3Context"
import { apiService } from "@/services/api"
import { SUPPORTED_CHAINS, UI_CONFIG } from "@/constants/web3"

const styles = [
  { id: "realistic", name: "Realistic", description: "Photorealistic imagery" },
  { id: "anime", name: "Anime", description: "Japanese animation style" },
  { id: "digital-art", name: "Digital Art", description: "Modern digital artwork" },
  { id: "painting", name: "Painting", description: "Traditional painting style" },
  { id: "sketch", name: "Sketch", description: "Hand-drawn sketch style" },
  { id: "3d", name: "3D Render", description: "Three-dimensional rendering" },
]

interface CreationStep {
  id: string
  title: string
  description: string
  status: 'pending' | 'active' | 'completed' | 'error'
}

export function CreateNFTForm() {
  const { wallet, isSupportedChain, requestNFT } = useWeb3()
  
  // Form state
  const [prompt, setPrompt] = useState("")
  const [selectedStyle, setSelectedStyle] = useState("")
  const [selectedChain, setSelectedChain] = useState("")
  const [nftName, setNftName] = useState("")
  const [nftDescription, setNftDescription] = useState("")
  const [royalty, setRoyalty] = useState(5)
  const [useAdvanced, setUseAdvanced] = useState(false)
  
  // Creation flow state
  const [isCreating, setIsCreating] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [transactionHash, setTransactionHash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const [steps, setSteps] = useState<CreationStep[]>([
    { id: 'generate', title: 'AI Generation', description: 'Creating your artwork with AI', status: 'pending' },
    { id: 'metadata', title: 'Metadata Creation', description: 'Preparing NFT metadata', status: 'pending' },
    { id: 'mint', title: 'Blockchain Mint', description: 'Minting on the blockchain', status: 'pending' },
    { id: 'complete', title: 'Complete', description: 'NFT successfully created', status: 'pending' }
  ])

  const updateStepStatus = (stepIndex: number, status: CreationStep['status']) => {
    setSteps(prev => prev.map((step, index) => 
      index === stepIndex ? { ...step, status } : step
    ))
  }

  const resetForm = () => {
    setPrompt("")
    setSelectedStyle("")
    setNftName("")
    setNftDescription("")
    setIsCreating(false)
    setCurrentStep(0)
    setGeneratedImage(null)
    setTransactionHash(null)
    setError(null)
    setSteps(prev => prev.map(step => ({ ...step, status: 'pending' })))
  }

  const handleCreate = async () => {
    if (!wallet.isConnected || !prompt.trim()) return
    
    setIsCreating(true)
    setError(null)
    setCurrentStep(0)
    
    try {
      // Step 1: AI Generation
      updateStepStatus(0, 'active')
      
      const aiResponse = await apiService.generateAI({
        prompt: prompt,
        style: selectedStyle,
        model: 'gemini', // or 'openai'
        options: {
          size: '1024x1024',
          quality: 'standard'
        }
      });
      
      if (!aiResponse.success || !aiResponse.data?.imageUrl) {
        throw new Error(aiResponse.error || 'AI generation failed')
      }
      
      setGeneratedImage(aiResponse.data.imageUrl)
      updateStepStatus(0, 'completed')
      setCurrentStep(1)
      
      // Step 2: Prepare and upload metadata
      updateStepStatus(1, 'active')
      
      const metadata = {
        name: nftName || `AI Generated: ${prompt.slice(0, 30)}...`,
        description: nftDescription || `Generated with prompt: "${prompt}"`,
        image: aiResponse.data.imageUrl,
        attributes: [
          { trait_type: "Style", value: selectedStyle || "Default" },
          { trait_type: "AI Model", value: aiResponse.data.model },
          { trait_type: "Generation Method", value: "ChainWeave AI" },
          { trait_type: "Prompt", value: prompt.slice(0, 100) }
        ],
        external_url: "https://chainweave-ai.com",
        background_color: "000000",
        animation_url: null,
        created_with: "ChainWeave AI Platform",
        creator: wallet.address,
        royalty_percentage: royalty
      };

      const metadataResponse = await apiService.uploadMetadataToIPFS(metadata);
      
      if (!metadataResponse.success || !metadataResponse.data?.ipfsHash) {
        throw new Error(metadataResponse.error || 'Metadata upload failed')
      }
      
      updateStepStatus(1, 'completed')
      setCurrentStep(2)
      
      // Step 3: Mint NFT on blockchain
      updateStepStatus(2, 'active')
      
      const targetChainId = parseInt(selectedChain) || 7001; // Default to ZetaChain
      
      const mintResponse = await apiService.mintNFT({
        to: wallet.address!,
        name: metadata.name,
        description: metadata.description,
        imageUrl: aiResponse.data.imageUrl,
        metadata: metadata,
        royalty: royalty * 100, // Convert to basis points (5% = 500)
        targetChain: targetChainId
      });
      
      if (!mintResponse.success || !mintResponse.data?.transactionHash) {
        throw new Error(mintResponse.error || 'NFT minting failed')
      }
      
      setTransactionHash(mintResponse.data.transactionHash)
      updateStepStatus(2, 'completed')
      setCurrentStep(3)
      updateStepStatus(3, 'completed')
      
    } catch (err: any) {
      console.error('NFT creation failed:', err)
      setError(err.message || 'Creation failed')
      updateStepStatus(currentStep, 'error')
    } finally {
      setIsCreating(false)
    }
  }

  const isFormValid = prompt.trim().length > 0 && wallet.isConnected && isSupportedChain

  // Show creation progress
  if (isCreating || transactionHash) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6 py-4"
      >
        <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {transactionHash ? (
                <>
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  NFT Created Successfully!
                </>
              ) : (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Your NFT
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Progress Steps */}
            <div className="space-y-4">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step.status === 'completed' 
                      ? 'bg-emerald-500 text-white' 
                      : step.status === 'active'
                      ? 'bg-primary text-primary-foreground'
                      : step.status === 'error'
                      ? 'bg-destructive text-destructive-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {step.status === 'completed' ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : step.status === 'active' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : step.status === 'error' ? (
                      <AlertCircle className="w-4 h-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{step.title}</p>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Generated Image Preview */}
            {generatedImage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="border rounded-lg overflow-hidden"
              >
                <img 
                  src={generatedImage} 
                  alt="Generated NFT" 
                  className="w-full h-64 object-cover"
                />
              </motion.div>
            )}

            {/* Transaction Details */}
            {transactionHash && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-emerald-700 dark:text-emerald-400">
                      Transaction Submitted
                    </p>
                    <p className="text-sm text-emerald-600 dark:text-emerald-500 font-mono">
                      {transactionHash.slice(0, 20)}...
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a 
                      href={`https://athens3.explorer.zetachain.com/tx/${transactionHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      View
                    </a>
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Error Display */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Action Buttons */}
            <div className="flex pt-6 gap-2">
              {transactionHash ? (
                <Button onClick={resetForm} className="flex-1">
                  Create Another NFT
                </Button>
              ) : (
                <Button variant="outline" onClick={resetForm} className="flex-1">
                  Cancel
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  // Main form interface
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Create AI NFT
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="prompt" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="prompt">AI Prompt</TabsTrigger>
              <TabsTrigger value="settings">NFT Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="prompt" className="space-y-6">
              {/* Prompt Input */}
              <div className="space-y-2">
                <Label htmlFor="prompt">Describe your NFT</Label>
                <Textarea
                  id="prompt"
                  placeholder="A futuristic dragon flying through a cyberpunk city..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  maxLength={UI_CONFIG.MAX_PROMPT_LENGTH}
                  rows={4}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Be creative and specific for better results</span>
                  <span>{prompt.length}/{UI_CONFIG.MAX_PROMPT_LENGTH}</span>
                </div>
              </div>

              {/* Style Selection */}
              <div className="space-y-3">
                <Label>Art Style</Label>
                <div className="grid grid-cols-2 gap-3">
                  {styles.map((style) => (
                    <Card
                      key={style.id}
                      className={`cursor-pointer transition-colors ${
                        selectedStyle === style.id
                          ? 'border-primary bg-primary/5'
                          : 'hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedStyle(style.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <Palette className="w-4 h-4" />
                          <div>
                            <p className="font-medium text-sm">{style.name}</p>
                            <p className="text-xs text-muted-foreground">{style.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              {/* Chain Selection */}
              <div className="space-y-2">
                <Label>Target Blockchain</Label>
                <Select value={selectedChain} onValueChange={setSelectedChain}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select blockchain to mint on" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_CHAINS.map((chain) => (
                      <SelectItem key={chain.chainId} value={chain.chainId.toString()}>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-2 h-2 rounded-full" 
                            style={{ backgroundColor: chain.colorHex }}
                          />
                          {chain.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Advanced Options */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Switch 
                    checked={useAdvanced} 
                    onCheckedChange={setUseAdvanced}
                  />
                  <Label>Advanced Options</Label>
                </div>

                <AnimatePresence>
                  {useAdvanced && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4"
                    >
                      <div className="space-y-2">
                        <Label htmlFor="name">NFT Name (Optional)</Label>
                        <Input
                          id="name"
                          value={nftName}
                          onChange={(e) => setNftName(e.target.value)}
                          placeholder="My Awesome NFT"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Description (Optional)</Label>
                        <Textarea
                          id="description"
                          value={nftDescription}
                          onChange={(e) => setNftDescription(e.target.value)}
                          placeholder="A detailed description of your NFT..."
                          rows={3}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="royalty">Creator Royalty: {royalty}%</Label>
                        <input
                          type="range"
                          id="royalty"
                          min="0"
                          max="10"
                          step="0.5"
                          value={royalty}
                          onChange={(e) => setRoyalty(parseFloat(e.target.value))}
                          className="w-full"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </TabsContent>
          </Tabs>

          {/* Wallet Status */}
          {!wallet.isConnected && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please connect your wallet to create NFTs
              </AlertDescription>
            </Alert>
          )}

          {wallet.isConnected && !isSupportedChain && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please switch to a supported network
              </AlertDescription>
            </Alert>
          )}

          {/* Create Button */}
          <Button
            onClick={handleCreate}
            disabled={!isFormValid || isCreating}
            className="w-full pt-4 h-12"
            size="lg"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating NFT...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Create NFT with AI
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}
