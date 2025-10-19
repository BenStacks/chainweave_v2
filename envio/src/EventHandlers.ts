/**
 * Envio Event Handlers
 *
 * Handles blockchain events and updates the indexed database
 * This creates the unified cross-chain NFT gallery
 */

import {
  ChainWeaveNFT_NFTMinted_event,
  ChainWeaveNFT_Transfer_event,
  ChainWeaveNFT_NFTBurned_event,
} from "generated";

/**
 * Handle NFT Minted event
 *
 * Creates NFT entity and updates user/platform stats
 */
export async function handleNFTMinted(event: ChainWeaveNFT_NFTMinted_event) {
  const { tokenId, owner, tokenURI, timestamp } = event.params;
  const { chainId, srcAddress: contractAddress } = event;

  console.log(`📝 NFTMinted: Token #${tokenId} on chain ${chainId} to ${owner}`);

  // Create NFT entity
  const nftId = `${chainId}_${contractAddress}_${tokenId}`;

  await event.context.NFT.set({
    id: nftId,
    tokenId: tokenId.toString(),
    owner: owner.toLowerCase(),
    uri: tokenURI,
    chainId,
    contractAddress: contractAddress.toLowerCase(),
    mintedAt: timestamp,
    updatedAt: timestamp,
    burned: false,
    transfers: 0,
  });

  // Update or create User entity for minter
  const userId = owner.toLowerCase();
  const user = await event.context.User.get(userId);

  if (user) {
    await event.context.User.set({
      ...user,
      totalMinted: user.totalMinted + 1,
      lastActivity: timestamp,
    });
  } else {
    await event.context.User.set({
      id: userId,
      address: owner.toLowerCase(),
      totalMinted: 1,
      totalBurned: 0,
      totalReceived: 0,
      totalSent: 0,
      firstActivity: timestamp,
      lastActivity: timestamp,
    });
  }

  // Update platform stats
  const statsId = `stats_${chainId}`;
  const stats = await event.context.PlatformStats.get(statsId);

  if (stats) {
    await event.context.PlatformStats.set({
      ...stats,
      totalMinted: stats.totalMinted + 1,
      totalUsers: user ? stats.totalUsers : stats.totalUsers + 1,
      lastUpdated: timestamp,
    });
  } else {
    await event.context.PlatformStats.set({
      id: statsId,
      totalMinted: 1,
      totalBurned: 0,
      totalUsers: 1,
      totalTransfers: 0,
      lastUpdated: timestamp,
      chainId,
    });
  }
}

/**
 * Handle Transfer event
 *
 * Updates NFT ownership and user stats
 */
export async function handleTransfer(event: ChainWeaveNFT_Transfer_event) {
  const { from, to, tokenId } = event.params;
  const { chainId, srcAddress: contractAddress, block } = event;

  // Skip minting events (handled by NFTMinted)
  if (from === "0x0000000000000000000000000000000000000000") {
    return;
  }

  // Skip burning events (handled by NFTBurned)
  if (to === "0x0000000000000000000000000000000000000000") {
    return;
  }

  console.log(`🔄 Transfer: Token #${tokenId} on chain ${chainId} from ${from} to ${to}`);

  // Update NFT owner
  const nftId = `${chainId}_${contractAddress}_${tokenId}`;
  const nft = await event.context.NFT.get(nftId);

  if (nft) {
    await event.context.NFT.set({
      ...nft,
      owner: to.toLowerCase(),
      updatedAt: BigInt(block.timestamp),
      transfers: nft.transfers + 1,
    });
  }

  // Update sender stats
  const senderId = from.toLowerCase();
  const sender = await event.context.User.get(senderId);

  if (sender) {
    await event.context.User.set({
      ...sender,
      totalSent: sender.totalSent + 1,
      lastActivity: BigInt(block.timestamp),
    });
  }

  // Update receiver stats
  const receiverId = to.toLowerCase();
  const receiver = await event.context.User.get(receiverId);

  if (receiver) {
    await event.context.User.set({
      ...receiver,
      totalReceived: receiver.totalReceived + 1,
      lastActivity: BigInt(block.timestamp),
    });
  } else {
    await event.context.User.set({
      id: receiverId,
      address: to.toLowerCase(),
      totalMinted: 0,
      totalBurned: 0,
      totalReceived: 1,
      totalSent: 0,
      firstActivity: BigInt(block.timestamp),
      lastActivity: BigInt(block.timestamp),
    });
  }

  // Update platform stats
  const statsId = `stats_${chainId}`;
  const stats = await event.context.PlatformStats.get(statsId);

  if (stats) {
    await event.context.PlatformStats.set({
      ...stats,
      totalTransfers: stats.totalTransfers + 1,
      lastUpdated: BigInt(block.timestamp),
    });
  }
}

/**
 * Handle NFT Burned event
 *
 * Marks NFT as burned and updates stats
 */
export async function handleNFTBurned(event: ChainWeaveNFT_NFTBurned_event) {
  const { tokenId, owner, timestamp } = event.params;
  const { chainId, srcAddress: contractAddress } = event;

  console.log(`🔥 NFTBurned: Token #${tokenId} on chain ${chainId} by ${owner}`);

  // Mark NFT as burned
  const nftId = `${chainId}_${contractAddress}_${tokenId}`;
  const nft = await event.context.NFT.get(nftId);

  if (nft) {
    await event.context.NFT.set({
      ...nft,
      burned: true,
      updatedAt: timestamp,
    });
  }

  // Update user stats
  const userId = owner.toLowerCase();
  const user = await event.context.User.get(userId);

  if (user) {
    await event.context.User.set({
      ...user,
      totalBurned: user.totalBurned + 1,
      lastActivity: timestamp,
    });
  }

  // Update platform stats
  const statsId = `stats_${chainId}`;
  const stats = await event.context.PlatformStats.get(statsId);

  if (stats) {
    await event.context.PlatformStats.set({
      ...stats,
      totalBurned: stats.totalBurned + 1,
      lastUpdated: timestamp,
    });
  }
}
