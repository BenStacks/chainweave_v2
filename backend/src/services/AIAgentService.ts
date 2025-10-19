/**
 * AI Agent Service
 *
 * Full AI Agent that:
 * 1. Uses GPT-5-nano to interpret user prompts
 * 2. Generates optimized image prompts
 * 3. Creates NFT names and descriptions
 * 4. Extracts target chain intent
 * 5. Generates images via DALL-E 3 or Stability AI
 * 6. Creates complete NFT metadata packages
 *
 * This is the core of the $3,000 "Best AI Agent" bounty
 */

import OpenAI from "openai";
import axios from "axios";
import { logger } from "../utils/logger";

const openai = new OpenAI({
  apiKey: process.env['OPENAI_API_KEY'],
});

export interface AIAgentRequest {
  userPrompt: string;
  userAddress: string;
}

export interface AIAgentResponse {
  // AI-generated metadata
  nftName: string;
  nftDescription: string;
  imagePrompt: string;
  targetChain: "ethereum" | "monad" | "both";
  attributes: Array<{
    trait_type: string;
    value: string;
  }>;

  // Generated image
  imageUrl: string;

  // Processing info
  processingTimeMs: number;
}

export class AIAgentService {
  /**
   * Main AI Agent workflow
   */
  async processUserRequest(request: AIAgentRequest): Promise<AIAgentResponse> {
    const startTime = Date.now();

    try {
      logger.info(`🤖 AI Agent processing request from ${request.userAddress}`);
      logger.info(`   User prompt: "${request.userPrompt}"`);

      // Step 1: Use GPT-4o to interpret and enhance the prompt
      const interpretation = await this.interpretPrompt(request.userPrompt);

      logger.info("✅ GPT-5-nano interpretation complete");
      logger.info(`   NFT Name: ${interpretation.nftName}`);
      logger.info(`   Target Chain: ${interpretation.targetChain}`);
      logger.info(`   Image Prompt: ${interpretation.imagePrompt.substring(0, 100)}...`);

      // Step 2: Generate image using DALL-E 3
      const imageUrl = await this.generateImage(interpretation.imagePrompt);

      logger.info("✅ Image generated successfully");
      logger.info(`   Image URL: ${imageUrl}`);

      const processingTime = Date.now() - startTime;

      const response: AIAgentResponse = {
        nftName: interpretation.nftName,
        nftDescription: interpretation.nftDescription,
        imagePrompt: interpretation.imagePrompt,
        targetChain: interpretation.targetChain,
        attributes: interpretation.attributes,
        imageUrl,
        processingTimeMs: processingTime,
      };

      logger.info(`✅ AI Agent completed in ${processingTime}ms`);

      return response;
    } catch (error) {
      logger.error("❌ AI Agent error:", error);
      throw new Error(
        `AI Agent failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Step 1: Use GPT-5-nano to interpret user's creative intent
   */
  private async interpretPrompt(userPrompt: string) {
    const systemPrompt = `You are an AI agent for an NFT creation platform called "ChainWeave AI".

Your job is to interpret the user's creative vision and extract:
1. An optimized prompt for DALL-E 3 image generation (detailed, artistic, high-quality)
2. A perfect name for the NFT (creative, memorable, 2-5 words)
3. A compelling description (1-2 sentences, evocative, professional)
4. The target blockchain (if user mentions "Ethereum", "Monad", or "both chains")
5. NFT attributes/traits (extract 2-5 relevant characteristics)

Return ONLY valid JSON in this exact format:
{
  "imagePrompt": "hyper-detailed prompt for image generation",
  "nftName": "Creative NFT Name",
  "nftDescription": "Compelling description of the artwork",
  "targetChain": "ethereum" | "monad" | "both",
  "attributes": [
    {"trait_type": "Style", "value": "Cyberpunk"},
    {"trait_type": "Mood", "value": "Melancholic"}
  ]
}`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-5-nano",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.8,
        max_tokens: 800,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error("GPT-5-nano returned empty response");
      }

      // Parse JSON response
      const interpretation = JSON.parse(content);

      // Validate required fields
      if (
        !interpretation.imagePrompt ||
        !interpretation.nftName ||
        !interpretation.nftDescription
      ) {
        throw new Error("GPT-5-nano response missing required fields");
      }

      // Default to Ethereum if no chain specified
      if (!interpretation.targetChain) {
        interpretation.targetChain = "ethereum";
      }

      // Ensure attributes array exists
      if (!interpretation.attributes || !Array.isArray(interpretation.attributes)) {
        interpretation.attributes = [];
      }

      return interpretation as {
        imagePrompt: string;
        nftName: string;
        nftDescription: string;
        targetChain: "ethereum" | "monad" | "both";
        attributes: Array<{ trait_type: string; value: string }>;
      };
    } catch (error) {
      logger.error("GPT-4o interpretation error:", error);

      // Fallback: Create basic interpretation
      return {
        imagePrompt: `${userPrompt}, high quality, detailed, trending on artstation`,
        nftName: "AI Generated Artwork",
        nftDescription: userPrompt,
        targetChain: "ethereum" as const,
        attributes: [{ trait_type: "Type", value: "AI Generated" }],
      };
    }
  }

  /**
   * Step 2: Generate image using DALL-E 3
   */
  private async generateImage(imagePrompt: string): Promise<string> {
    try {
      logger.info("🎨 Generating image with DALL-E 3...");

      const response = await openai.images.generate({
        model: "dall-e-3",
        prompt: imagePrompt,
        n: 1,
        size: "1024x1024",
        quality: "standard", // or "hd" for higher quality (costs more)
        style: "vivid", // or "natural"
      });

      const imageUrl = response.data?.[0]?.url;
      if (!imageUrl) {
        throw new Error("DALL-E 3 returned no image URL");
      }

      logger.info("✅ DALL-E 3 image generated");

      return imageUrl;
    } catch (error) {
      logger.error("DALL-E 3 error:", error);

      // Fallback: Try Stability AI (if configured)
      return this.generateImageWithStabilityAI(imagePrompt);
    }
  }

  /**
   * Fallback: Generate image using Stability AI
   */
  private async generateImageWithStabilityAI(prompt: string): Promise<string> {
    const stabilityApiKey = process.env['STABILITY_API_KEY'];

    if (!stabilityApiKey) {
      throw new Error("No image generation API key configured");
    }

    try {
      logger.info("🎨 Generating image with Stability AI (fallback)...");

      const response = await axios.post(
        "https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image",
        {
          text_prompts: [{ text: prompt, weight: 1 }],
          cfg_scale: 7,
          height: 1024,
          width: 1024,
          samples: 1,
          steps: 30,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${stabilityApiKey}`,
          },
        }
      );

      const imageBase64 = response.data.artifacts[0]?.base64;
      if (!imageBase64) {
        throw new Error("Stability AI returned no image");
      }

      // Convert base64 to URL (you'd upload to IPFS/cloud storage here)
      const imageUrl = `data:image/png;base64,${imageBase64}`;

      logger.info("✅ Stability AI image generated");

      return imageUrl;
    } catch (error) {
      logger.error("Stability AI error:", error);
      throw new Error("All image generation methods failed");
    }
  }

  /**
   * Create complete NFT metadata package
   */
  createNFTMetadata(agentResponse: AIAgentResponse): object {
    return {
      name: agentResponse.nftName,
      description: agentResponse.nftDescription,
      image: agentResponse.imageUrl,
      attributes: [
        ...agentResponse.attributes,
        {
          trait_type: "Created By",
          value: "ChainWeave AI Agent",
        },
        {
          trait_type: "Generation Time",
          value: `${(agentResponse.processingTimeMs / 1000).toFixed(2)}s`,
        },
      ],
      external_url: "https://chainweave.ai",
      created_at: new Date().toISOString(),
    };
  }
}

export default new AIAgentService();
