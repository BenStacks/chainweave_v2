/**
 * Delegation Service
 *
 * Handles MetaMask Smart Account delegations for gasless NFT minting
 * Uses ERC-7710 delegation framework
 */

import { ethers } from "ethers";
import logger from "../utils/logger";

interface DelegationRequest {
  userAddress: string; // Smart Account address
  chainId: number;
  sessionKey: string; // Public key of the session
  maxMints?: number; // Maximum mints allowed
  expiryHours?: number; // Hours until delegation expires
}

interface DelegationData {
  delegator: string;
  delegate: string;
  caveats: any[];
  salt: string;
  signature: string;
  expiry: number;
}

export class DelegationService {
  /**
   * Create a new delegation for a user
   * This will be called after user creates Smart Account
   */
  async createDelegation(request: DelegationRequest): Promise<DelegationData> {
    try {
      logger.info(`Creating delegation for user: ${request.userAddress}`);

      const { userAddress, sessionKey, maxMints = 10, expiryHours = 168 } = request; // Default 7 days

      // Calculate expiry timestamp
      const now = Math.floor(Date.now() / 1000);
      const expiry = now + expiryHours * 60 * 60;

      // Create caveats (permission restrictions)
      const caveats = this.createCaveats({
        maxMints,
        expiry,
        allowedFunctions: ["mintNFT", "batchMintNFT"],
      });

      // Generate random salt
      const salt = ethers.hexlify(ethers.randomBytes(32));

      // Create delegation data structure
      const delegationData: DelegationData = {
        delegator: userAddress, // The Smart Account
        delegate: sessionKey, // The session key that can execute
        caveats,
        salt,
        signature: "0x", // Will be signed by frontend
        expiry,
      };

      logger.info(`Delegation created successfully for ${userAddress}`);

      return delegationData;
    } catch (error) {
      logger.error("Error creating delegation:", error);
      throw new Error("Failed to create delegation");
    }
  }

  /**
   * Create caveat enforcers for delegation permissions
   */
  private createCaveats(params: {
    maxMints: number;
    expiry: number;
    allowedFunctions: string[];
  }): any[] {
    const caveats = [];

    // Caveat 1: Allowed function selectors
    // NOTE: These addresses need to be deployed caveat enforcer contracts
    caveats.push({
      enforcer: "0x0000000000000000000000000000000000000001", // Placeholder
      terms: this.encodeAllowedFunctionsCaveat(params.allowedFunctions),
    });

    // Caveat 2: Max calls limit
    caveats.push({
      enforcer: "0x0000000000000000000000000000000000000002", // Placeholder
      terms: this.encodeMaxCallsCaveat(params.maxMints),
    });

    // Caveat 3: Timestamp expiry
    caveats.push({
      enforcer: "0x0000000000000000000000000000000000000003", // Placeholder
      terms: this.encodeTimestampCaveat(params.expiry),
    });

    return caveats;
  }

  /**
   * Encode allowed functions caveat
   */
  private encodeAllowedFunctionsCaveat(functions: string[]): string {
    // Get function selectors for mintNFT and batchMintNFT
    const abiCoder = ethers.AbiCoder.defaultAbiCoder();

    const selectors = functions.map((funcName) => {
      if (funcName === "mintNFT") {
        // keccak256("mintNFT(address,string)")
        return ethers.id("mintNFT(address,string)").slice(0, 10);
      }
      if (funcName === "batchMintNFT") {
        // keccak256("batchMintNFT(address[],string[])")
        return ethers.id("batchMintNFT(address[],string[])").slice(0, 10);
      }
      return "0x00000000";
    });

    return abiCoder.encode(["bytes4[]"], [selectors]);
  }

  /**
   * Encode max calls caveat
   */
  private encodeMaxCallsCaveat(maxCalls: number): string {
    const abiCoder = ethers.AbiCoder.defaultAbiCoder();
    return abiCoder.encode(["uint256"], [maxCalls]);
  }

  /**
   * Encode timestamp caveat
   */
  private encodeTimestampCaveat(timestamp: number): string {
    const abiCoder = ethers.AbiCoder.defaultAbiCoder();
    return abiCoder.encode(["uint256"], [timestamp]);
  }

  /**
   * Verify if a delegation is still valid
   */
  async verifyDelegation(delegationData: DelegationData): Promise<boolean> {
    try {
      const now = Math.floor(Date.now() / 1000);

      // Check if delegation has expired
      if (delegationData.expiry < now) {
        logger.warn(`Delegation expired for ${delegationData.delegator}`);
        return false;
      }

      // Additional verification can be added here
      // - Check signature validity
      // - Check remaining mint count
      // - etc.

      return true;
    } catch (error) {
      logger.error("Error verifying delegation:", error);
      return false;
    }
  }

  /**
   * Redeem a delegation to mint NFT (gasless)
   * This will be called by the backend when user requests a mint
   */
  async redeemDelegation(params: {
    delegationData: DelegationData;
    to: string;
    tokenUri: string;
    chainId: number;
  }): Promise<string> {
    try {
      const { delegationData, to, tokenUri, chainId } = params;

      // Verify delegation is still valid
      const isValid = await this.verifyDelegation(delegationData);
      if (!isValid) {
        throw new Error("Delegation is invalid or expired");
      }

      logger.info(`Redeeming delegation for mint to ${to}`);

      // TODO: Implement actual UserOperation submission via bundler
      // This would use Pimlico bundler client to submit the transaction

      // For now, return a mock transaction hash
      const mockTxHash = ethers.hexlify(ethers.randomBytes(32));

      logger.info(`Delegation redeemed successfully: ${mockTxHash}`);

      return mockTxHash;
    } catch (error) {
      logger.error("Error redeeming delegation:", error);
      throw new Error("Failed to redeem delegation");
    }
  }

  /**
   * Generate a session key pair for a user
   * The private key will be stored securely (encrypted) for backend operations
   */
  generateSessionKey(): {
    address: string;
    privateKey: string;
    publicKey: string;
  } {
    const wallet = ethers.Wallet.createRandom();

    return {
      address: wallet.address,
      privateKey: wallet.privateKey,
      publicKey: wallet.publicKey,
    };
  }

  /**
   * Revoke a delegation (if needed)
   */
  async revokeDelegation(
    delegatorAddress: string,
    delegateAddress: string
  ): Promise<boolean> {
    try {
      logger.info(
        `Revoking delegation: ${delegatorAddress} -> ${delegateAddress}`
      );

      // TODO: Implement on-chain revocation if supported by delegation framework

      return true;
    } catch (error) {
      logger.error("Error revoking delegation:", error);
      return false;
    }
  }
}

export default new DelegationService();
