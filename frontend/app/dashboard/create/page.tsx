"use client"

import { useState } from "react"
import {
  CreateNFTForm,
  DashboardLayout,
  NFTPreview
} from "@/components/dashboard"
import { DelegationLog } from "@/components/dashboard/delegation-log"

export default function CreateNFTPage() {
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [nftName, setNftName] = useState("")
  const [nftDescription, setNftDescription] = useState("")

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            Create New NFT
          </h1>
          <p className="text-muted-foreground mt-2">
            Upload your artwork or generate with AI to mint a unique NFT
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CreateNFTForm
            onImageGenerated={setGeneratedImage}
            onNameChange={setNftName}
            onDescriptionChange={setNftDescription}
          />
          <NFTPreview
            imageUrl={generatedImage}
            name={nftName}
            description={nftDescription}
          />
        </div>
      </div>

      {/* Floating Delegation Log for Demo */}
      <DelegationLog />
    </DashboardLayout>
  )
}
