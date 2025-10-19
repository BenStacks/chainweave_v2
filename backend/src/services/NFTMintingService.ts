/**
 * NFT Minting Service
 *
 * Handles NFT minting with delegation support
 * Integrates AI Agent, IPFS, and blockchain
 */

import { ethers } from "ethers";
import aiAgentService, { type AIAgentRequest } from "./AIAgentService";
import ipfsService from "./IPFSServiceAdapter";
import web3Config, { CHAIN_IDS } from "../config/web3";
import logger from "../utils/logger";
import ChainWeaveNFTAbi from "../../contracts/ChainWeaveNFT.json";

export interface MintNFTRequest {
  userPrompt: string;
  userAddress: string;
  targetChain?: "ethereum" | "monad" | "both";
}

export interface MintNFTResponse {
  success: boolean;
  nftName: string;
  nftDescription: string;
  imageUrl: string;
  ipfsImageHash: string;
  ipfsMetadataHash: string;
  tokenURI: string;
  targetChain: string;
  transactionHash?: string;
  error?: string;
}

export class NFTMintingService {
  /**
   * Full minting workflow: AI generation → IPFS upload → Blockchain mint
   */
  async mintWithAI(request: MintNFTRequest): Promise<MintNFTResponse> {
    try {
      logger.info("🎨 Starting AI-powered NFT minting...");
      logger.info(`   User: ${request.userAddress}`);
      logger.info(`   Prompt: "${request.userPrompt}"`);

      // Step 1: AI Agent generates everything
      const aiAgentRequest: AIAgentRequest = {
        userPrompt: request.userPrompt,
        userAddress: request.userAddress,
      };

      const aiResponse = await aiAgentService.processUserRequest(aiAgentRequest);

      // Override target chain if specified by user
      const targetChain = request.targetChain || aiResponse.targetChain;

      logger.info("✅ AI generation complete");
      logger.info(`   NFT: ${aiResponse.nftName}`);
      logger.info(`   Target Chain: ${targetChain}`);

      // Step 2: Create complete NFT metadata
      const metadata = aiAgentService.createNFTMetadata(aiResponse);

      logger.info("📦 NFT Metadata:");
      logger.info(JSON.stringify(metadata, null, 2));

      // Step 3: Upload image and metadata to IPFS
      logger.info("📤 Uploading to IPFS...");

      const ipfsImageHash = await ipfsService.uploadImageFromURL(aiResponse.imageUrl);
      logger.info(`   Image IPFS: ipfs://${ipfsImageHash}`);

      const ipfsMetadataHash = await ipfsService.uploadJSON(metadata);
      logger.info(`   Metadata IPFS: ipfs://${ipfsMetadataHash}`);

      const tokenURI = `ipfs://${ipfsMetadataHash}`;

      // Step 4: Mint NFT on blockchain (optional - can be done via delegation)
      let transactionHash: string | undefined;

      // For now, we return the data and let the frontend handle minting via delegation
      // In production, you could mint directly here if needed

      logger.info("✅ NFT ready for minting");

      return {
        success: true,
        nftName: aiResponse.nftName,
        nftDescription: aiResponse.nftDescription,
        imageUrl: aiResponse.imageUrl,
        ipfsImageHash,
        ipfsMetadataHash,
        tokenURI,
        targetChain,
        transactionHash,
      };
    } catch (error) {
      logger.error("❌ NFT minting error:", error);

      return {
        success: false,
        nftName: "",
        nftDescription: "",
        imageUrl: "",
        ipfsImageHash: "",
        ipfsMetadataHash: "",
        tokenURI: "",
        targetChain: "",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Mint NFT directly to blockchain (non-delegated)
   */
  async mintDirectly(
    tokenURI: string,
    recipientAddress: string,
    chainId: number
  ): Promise<string> {
    try {
      logger.info("⛓️  Minting NFT directly to blockchain...");
      logger.info(`   Chain: ${chainId}`);
      logger.info(`   Recipient: ${recipientAddress}`);
      logger.info(`   Token URI: ${tokenURI}`);

      const signer = web3Config.getSigner(chainId);
      const contract = web3Config.getContract(chainId, ChainWeaveNFTAbi, true);

      // Check if contract has mintNFT function
      const mintFee = await contract.mintFee();
      logger.info(`   Mint Fee: ${ethers.formatEther(mintFee)} ETH`);

      // Mint the NFT
      const tx = await contract.mintNFT(recipientAddress, tokenURI, {
        value: mintFee,
        gasLimit: 500000,
      });

      logger.info(`   Transaction sent: ${tx.hash}`);

      const receipt = await tx.wait();
      logger.info(`✅ NFT minted! Block: ${receipt.blockNumber}`);

      return tx.hash;
    } catch (error) {
      logger.error("❌ Direct minting error:", error);
      throw error;
    }
  }

  /**
   * Get NFT metadata from IPFS
   */
  async getNFTMetadata(tokenURI: string): Promise<any> {
    try {
      if (tokenURI.startsWith("ipfs://")) {
        const hash = tokenURI.replace("ipfs://", "");
        return await ipfsService.getJSON(hash);
      }

      // If it's an HTTP URL, fetch directly
      const response = await fetch(tokenURI);
      return await response.json();
    } catch (error) {
      logger.error("Error fetching NFT metadata:", error);
      throw error;
    }
  }
}

export default new NFTMintingService();
