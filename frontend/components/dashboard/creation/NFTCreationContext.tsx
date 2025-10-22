'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'

interface NFTCreationContextType {
  generatedImage: string | null
  nftName: string
  nftDescription: string
  setGeneratedImage: (url: string | null) => void
  setNftName: (name: string) => void
  setNftDescription: (description: string) => void
}

const NFTCreationContext = createContext<NFTCreationContextType | undefined>(undefined)

export const NFTCreationProvider = ({ children }: { children: ReactNode }) => {
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [nftName, setNftName] = useState('')
  const [nftDescription, setNftDescription] = useState('')

  return (
    <NFTCreationContext.Provider
      value={{
        generatedImage,
        nftName,
        nftDescription,
        setGeneratedImage,
        setNftName,
        setNftDescription,
      }}
    >
      {children}
    </NFTCreationContext.Provider>
  )
}

export const useNFTCreation = () => {
  const context = useContext(NFTCreationContext)
  if (context === undefined) {
    throw new Error('useNFTCreation must be used within NFTCreationProvider')
  }
  return context
}
