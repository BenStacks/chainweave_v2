/**
 * AI Routes
 *
 * API endpoints for AI Agent and NFT generation
 */

import { Router, Request, Response } from "express";
import aiAgentService from "../services/AIAgentService";
import nftMintingService from "../services/NFTMintingService";
import logger from "../utils/logger";

const router = Router();

/**
 * POST /api/ai/generate
 *
 * Full AI Agent workflow:
 * - Generate NFT metadata with GPT-4o
 * - Generate image with DALL-E 3
 * - Upload to IPFS
 * - Return complete NFT package
 */
router.post("/generate", async (req: Request, res: Response) => {
  try {
    const { userPrompt, userAddress, targetChain } = req.body;

    if (!userPrompt || !userAddress) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: userPrompt, userAddress",
      });
    }

    logger.info(`🎨 AI generation request from ${userAddress}`);

    const result = await nftMintingService.mintWithAI({
      userPrompt,
      userAddress,
      targetChain,
    });

    res.json(result);
  } catch (error) {
    logger.error("AI generation error:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "AI generation failed",
    });
  }
});

/**
 * POST /api/ai/interpret
 *
 * Use GPT-4o to interpret prompt only (no image generation)
 */
router.post("/interpret", async (req: Request, res: Response) => {
  try {
    const { userPrompt, userAddress } = req.body;

    if (!userPrompt || !userAddress) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: userPrompt, userAddress",
      });
    }

    const result = await aiAgentService.processUserRequest({
      userPrompt,
      userAddress,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error("AI interpretation error:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "AI interpretation failed",
    });
  }
});

/**
 * GET /api/ai/health
 *
 * Check AI service health
 */
router.get("/health", async (req: Request, res: Response) => {
  try {
    const openaiConfigured = !!process.env.OPENAI_API_KEY;
    const stabilityConfigured = !!process.env.STABILITY_API_KEY;
    const pinataConfigured = !!process.env.PINATA_JWT;

    res.json({
      success: true,
      services: {
        gpt4o: openaiConfigured ? "configured" : "missing API key",
        dalle3: openaiConfigured ? "configured" : "missing API key",
        stabilityAI: stabilityConfigured ? "configured" : "not configured",
        ipfs: pinataConfigured ? "configured" : "missing API key",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Health check failed",
    });
  }
});

export default router;
