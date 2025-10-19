/**
 * IPFS Service Adapter
 *
 * Simple adapter for the existing IPFS service
 * to ensure compatibility with the new NFT minting service
 */

import { PinataSDK } from "pinata";
import axios from "axios";
import logger from "../utils/logger";

class IPFSServiceAdapter {
  private pinata: PinataSDK;

  constructor() {
    const jwt = process.env.PINATA_JWT;
    const gateway = process.env.PINATA_GATEWAY || "gateway.pinata.cloud";

    if (!jwt) {
      logger.warn("⚠️  PINATA_JWT not configured - IPFS uploads will fail");
    }

    this.pinata = new PinataSDK({
      pinataJwt: jwt || "",
      pinataGateway: `https://${gateway}`,
    });

    this.testConnection();
  }

  /**
   * Test IPFS connection
   */
  private async testConnection(): Promise<void> {
    try {
      await this.pinata.testAuthentication();
      logger.info("✅ IPFS service connected successfully");
    } catch (error) {
      logger.error("❌ Failed to connect to IPFS service:", error);
    }
  }

  /**
   * Upload image from URL to IPFS
   */
  async uploadImageFromURL(imageUrl: string): Promise<string> {
    try {
      logger.info("📤 Uploading image to IPFS from URL:", imageUrl);

      // Download image from URL
      const response = await axios.get(imageUrl, {
        responseType: "arraybuffer",
        timeout: 30000,
      });

      if (response.status !== 200) {
        throw new Error(`Failed to fetch image: ${response.status}`);
      }

      const imageBuffer = Buffer.from(response.data);
      const contentType = response.headers["content-type"] || "image/png";

      // Generate filename
      const hash = require("crypto")
        .createHash("md5")
        .update(imageBuffer)
        .digest("hex");
      const extension = contentType.split("/")[1] || "png";
      const filename = `chainweave-${hash}.${extension}`;

      // Convert buffer to File and upload
      const file = new File([imageBuffer], filename, { type: contentType });
      const result = await this.pinata.upload.file(file);

      logger.info("✅ Image uploaded to IPFS:", result.IpfsHash);

      return result.IpfsHash;
    } catch (error) {
      logger.error("❌ IPFS image upload error:", error);
      throw new Error(
        `Failed to upload image to IPFS: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Upload JSON metadata to IPFS
   */
  async uploadJSON(metadata: object): Promise<string> {
    try {
      logger.info("📤 Uploading JSON metadata to IPFS");

      const result = await this.pinata.upload.json(metadata);

      logger.info("✅ Metadata uploaded to IPFS:", result.IpfsHash);

      return result.IpfsHash;
    } catch (error) {
      logger.error("❌ IPFS JSON upload error:", error);
      throw new Error(
        `Failed to upload JSON to IPFS: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get JSON from IPFS
   */
  async getJSON(ipfsHash: string): Promise<any> {
    try {
      const url = `https://${process.env.PINATA_GATEWAY || "gateway.pinata.cloud"}/ipfs/${ipfsHash}`;
      const response = await axios.get(url, { timeout: 10000 });
      return response.data;
    } catch (error) {
      logger.error("❌ IPFS JSON fetch error:", error);
      throw new Error(
        `Failed to fetch JSON from IPFS: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get image URL from IPFS hash
   */
  getImageURL(ipfsHash: string): string {
    return `https://${process.env.PINATA_GATEWAY || "gateway.pinata.cloud"}/ipfs/${ipfsHash}`;
  }
}

export default new IPFSServiceAdapter();
