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
import { usePrivyWallet } from "@/src/hooks/usePrivyWallet"
import { useSmartAccountContext } from "@/src/providers/SmartAccountProvider"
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

interface CreateNFTFormProps {
  onImageGenerated?: (url: string | null) => void
  onNameChange?: (name: string) => void
  onDescriptionChange?: (description: string) => void
}

export function CreateNFTForm({ onImageGenerated, onNameChange, onDescriptionChange }: CreateNFTFormProps = {}) {
  const { wallet, isSupportedChain } = usePrivyWallet()
  const { smartAccount, hasDelegation, mintNFTWithDelegation } = useSmartAccountContext()

  // Form state
  const [prompt, setPrompt] = useState("")
  const [selectedStyle, setSelectedStyle] = useState("")
  const [selectedChain, setSelectedChain] = useState("10143") // Default to Monad Testnet (primary for hackathon)
  const [nftName, setNftName] = useState("")
  const [nftDescription, setNftDescription] = useState("")
  const [royalty, setRoyalty] = useState(5)
  const [useAdvanced, setUseAdvanced] = useState(false)
  // Default to gasless if delegation is available
  const [useGasless, setUseGasless] = useState(true)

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
      
      const targetChainId = parseInt(selectedChain) || 10143; // Default to Monad Testnet

      const aiResponse = await apiService.generateAI({
        prompt: prompt,
        destinationChainId: targetChainId,
        ...(selectedStyle && { style: selectedStyle }), // Only include style if not empty
        model: 'gemini', // or 'openai'
        options: {
          size: '1024x1024',
          quality: 'standard'
        }
      });

      console.log('AI Response:', aiResponse);

      // Backend returns data.artwork.imageUrl structure
      const imageUrl = aiResponse.data?.artwork?.imageUrl || aiResponse.data?.imageUrl;
      const ipfsHash = aiResponse.data?.artwork?.ipfsHash || aiResponse.data?.ipfsHash;
      const tokenURI = aiResponse.data?.artwork?.tokenURI || aiResponse.data?.tokenURI;

      if (!aiResponse.success || !imageUrl) {
        throw new Error(aiResponse.error || 'AI generation failed')
      }

      console.log('Generated Image URL:', imageUrl);
      console.log('IPFS Hash:', ipfsHash);
      console.log('Token URI:', tokenURI);

      setGeneratedImage(imageUrl)
      onImageGenerated?.(imageUrl) // Update parent for preview
      updateStepStatus(0, 'completed')
      setCurrentStep(1)
      
      // Step 2: Prepare metadata (skip IPFS upload, backend already did it)
      updateStepStatus(1, 'active')

      const metadata = {
        name: nftName || `AI Generated: ${prompt.slice(0, 30)}...`,
        description: nftDescription || `Generated with prompt: "${prompt}"`,
        image: imageUrl,
        attributes: [
          { trait_type: "Style", value: selectedStyle || "Default" },
          { trait_type: "Generation Method", value: "ChainWeave AI" },
          { trait_type: "Prompt", value: prompt.slice(0, 100) }
        ],
        external_url: "https://chainweave-ai.com",
        created_with: "ChainWeave AI Platform",
        creator: wallet.address,
        royalty_percentage: royalty
      };

      console.log('Metadata prepared:', metadata);

      updateStepStatus(1, 'completed')
      setCurrentStep(2)
      
      // Step 3: Mint NFT on blockchain
      updateStepStatus(2, 'active')

      let txHash: string | null = null;

      // Choose minting method based on gasless option
      if (useGasless && hasDelegation && smartAccount) {
        // Gasless minting using delegation
        console.log('🚀 USING GASLESS MINTING VIA METAMASK DELEGATION');
        console.log('✅ This will create REAL on-chain transactions with verifiable transaction hashes');

        const tokenUri = tokenURI || imageUrl;

        txHash = await mintNFTWithDelegation({
          recipientAddress: wallet.address!,
          tokenUri,
          chainId: targetChainId,
        });

        if (!txHash) {
          throw new Error('Gasless minting failed');
        }

        console.log('✅ GASLESS MINTING SUCCESSFUL! Transaction Hash:', txHash);
      } else {
        // Traditional minting via backend
        console.log('⚠️ USING TRADITIONAL BACKEND MINTING');
        console.log('⚠️ WARNING: This only creates DATABASE RECORDS, not blockchain transactions');

        const mintResponse = await apiService.mintNFT({
          to: wallet.address!,
          name: metadata.name,
          description: metadata.description,
          imageUrl: imageUrl,
          metadata: metadata,
          royalty: royalty * 100, // Convert to basis points (5% = 500)
          targetChain: targetChainId
        });

        console.log('Mint Response:', mintResponse);

        if (!mintResponse.success) {
          throw new Error(mintResponse.error || 'NFT minting failed')
        }

        // Backend creates a request, get the request ID
        const requestId = mintResponse.data?.requestId;
        txHash = mintResponse.data?.transactionHash;

        // If no transaction hash yet, trigger backend processing
        if (!txHash && requestId) {
          console.log('⏳ No transaction hash yet. Request ID:', requestId);
          console.log('🚀 Triggering backend processing...');

          try {
            // Trigger backend to process pending requests
            const processResult = await apiService.nft.processPendingRequests();
            console.log('✅ Backend processing triggered:', processResult);
          } catch (error) {
            console.warn('⚠️ Backend processing trigger failed:', error);
          }

          // Poll for the transaction hash
          console.log('🔄 Polling for transaction hash (up to 30 seconds)...');
          let attempts = 0;
          while (!txHash && attempts < 30) { // Poll for up to 30 seconds
            await new Promise(resolve => setTimeout(resolve, 1000));
            attempts++;

            try {
              const statusResponse = await apiService.nft.getRequestById(requestId);
              console.log(`Attempt ${attempts}/30:`, statusResponse.data?.status, 'TxHash:', statusResponse.data?.transactionHash);

              if (statusResponse.success && statusResponse.data?.transactionHash) {
                txHash = statusResponse.data.transactionHash;
                console.log('🎉 Transaction hash received:', txHash);
                break;
              }
            } catch (error) {
              console.warn(`Polling attempt ${attempts} failed:`, error);
            }
          }

          if (!txHash) {
            console.log('⏰ Polling timeout - Transaction still pending after 30 seconds');
            txHash = 'pending'; // Still pending after polling
          }
        } else if (!txHash) {
          txHash = 'pending';
        }
      }

      setTransactionHash(txHash)
      updateStepStatus(2, 'completed')
      setCurrentStep(3)
      updateStepStatus(3, 'completed')

      // Log transaction details for easy access
      const explorerUrl = parseInt(selectedChain) === 11155111
        ? `https://sepolia.etherscan.io/tx/${txHash}`
        : `https://explorer.testnet.monad.xyz/tx/${txHash}`;

      console.log('🎉 NFT CREATION COMPLETE!');
      console.log('Method Used:', useGasless && hasDelegation && smartAccount ? 'Gasless Delegation (On-chain)' : 'Backend (Database Only)');
      console.log('Transaction Hash:', txHash);
      console.log('View on Explorer:', explorerUrl);
      console.log('Click here to verify:', explorerUrl)
      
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
                className="p-6 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/20 rounded-lg space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                    </div>
                    <h3 className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {transactionHash === 'pending' ? 'NFT Request Created!' : 'Transaction Submitted Successfully!'}
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground pl-10">
                    {useGasless && hasDelegation && smartAccount
                      ? "✅ Minted on-chain using MetaMask Delegation"
                      : "⚠️ Created as database record (not on-chain)"
                    }
                  </p>
                </div>

                {transactionHash !== 'pending' ? (
                  <>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">Transaction Hash</p>
                      <div className="flex items-center gap-2 p-3 bg-background/50 rounded-md">
                        <code className="text-xs font-mono text-emerald-600 dark:text-emerald-500 flex-1 break-all">
                          {transactionHash}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => {
                            navigator.clipboard.writeText(transactionHash);
                          }}
                        >
                          📋
                        </Button>
                      </div>
                    </div>

                    <Button
                      variant="default"
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                      asChild
                    >
                      <a
                        href={
                          parseInt(selectedChain) === 11155111
                            ? `https://sepolia.etherscan.io/tx/${transactionHash}`
                            : `https://explorer.testnet.monad.xyz/tx/${transactionHash}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View on {parseInt(selectedChain) === 11155111 ? 'Sepolia Etherscan' : 'Monad Explorer'}
                      </a>
                    </Button>
                  </>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Your NFT request has been created and is being processed. Check the Collection page to see when minting completes.
                    </p>
                    <Button
                      variant="default"
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => window.location.href = '/dashboard/collection'}
                    >
                      View My Collection
                    </Button>
                  </div>
                )}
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

              {/* Gasless Minting Option */}
              {hasDelegation && smartAccount ? (
                <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <Label htmlFor="gasless" className="cursor-pointer">
                        Gasless Minting (Recommended)
                      </Label>
                    </div>
                    <Switch
                      id="gasless"
                      checked={useGasless}
                      onCheckedChange={setUseGasless}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {useGasless
                      ? "✅ Using MetaMask Delegation for real on-chain minting without gas fees"
                      : "⚠️ Traditional minting only creates database records (not on-chain)"
                    }
                  </p>
                </div>
              ) : (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Gasless minting not available.</strong> Please set up MetaMask Delegation for actual on-chain minting.
                    Traditional minting only creates database records without blockchain transactions.
                  </AlertDescription>
                </Alert>
              )}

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
                          onChange={(e) => {
                            setNftName(e.target.value)
                            onNameChange?.(e.target.value)
                          }}
                          placeholder="My Awesome NFT"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Description (Optional)</Label>
                        <Textarea
                          id="description"
                          value={nftDescription}
                          onChange={(e) => {
                            setNftDescription(e.target.value)
                            onDescriptionChange?.(e.target.value)
                          }}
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
            className="w-full pt-4 h-12 mt-6"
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
