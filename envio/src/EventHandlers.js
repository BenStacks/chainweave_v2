const { ChainWeaveNFT } = require("../generated");

/**
 * Handle NFT Minted event
 * Creates NFT entity and updates user/platform stats
 */
ChainWeaveNFT.NFTMinted.handler(async ({ event, context }) => {
  const { tokenId, owner, tokenURI, timestamp } = event.params;
  const { chainId, srcAddress: contractAddress } = event;

  console.log(`📝 NFTMinted: Token #${tokenId} on chain ${chainId} to ${owner}`);

  // Create NFT entity
  const nftId = `${chainId}_${contractAddress}_${tokenId}`;

  context.NFT.set({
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
  const user = await context.User.get(userId);

  if (user) {
    context.User.set({
      ...user,
      totalMinted: user.totalMinted + 1,
      lastActivity: timestamp,
    });
  } else {
    context.User.set({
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
  const stats = await context.PlatformStats.get(statsId);

  if (stats) {
    context.PlatformStats.set({
      ...stats,
      totalMinted: stats.totalMinted + 1,
      totalUsers: user ? stats.totalUsers : stats.totalUsers + 1,
      lastUpdated: timestamp,
    });
  } else {
    context.PlatformStats.set({
      id: statsId,
      totalMinted: 1,
      totalBurned: 0,
      totalUsers: 1,
      totalTransfers: 0,
      lastUpdated: timestamp,
      chainId,
    });
  }
});

/**
 * Handle Transfer event
 * Updates NFT ownership and user stats
 */
ChainWeaveNFT.Transfer.handler(async ({ event, context }) => {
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
  const nft = await context.NFT.get(nftId);

  if (nft) {
    context.NFT.set({
      ...nft,
      owner: to.toLowerCase(),
      updatedAt: BigInt(block.timestamp),
      transfers: nft.transfers + 1,
    });
  }

  // Update sender stats
  const senderId = from.toLowerCase();
  const sender = await context.User.get(senderId);

  if (sender) {
    context.User.set({
      ...sender,
      totalSent: sender.totalSent + 1,
      lastActivity: BigInt(block.timestamp),
    });
  }

  // Update receiver stats
  const receiverId = to.toLowerCase();
  const receiver = await context.User.get(receiverId);

  if (receiver) {
    context.User.set({
      ...receiver,
      totalReceived: receiver.totalReceived + 1,
      lastActivity: BigInt(block.timestamp),
    });
  } else {
    context.User.set({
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
  const stats = await context.PlatformStats.get(statsId);

  if (stats) {
    context.PlatformStats.set({
      ...stats,
      totalTransfers: stats.totalTransfers + 1,
      lastUpdated: BigInt(block.timestamp),
    });
  }
});

/**
 * Handle NFT Burned event
 * Marks NFT as burned and updates stats
 */
ChainWeaveNFT.NFTBurned.handler(async ({ event, context }) => {
  const { tokenId, owner, timestamp } = event.params;
  const { chainId, srcAddress: contractAddress } = event;

  console.log(`🔥 NFTBurned: Token #${tokenId} on chain ${chainId} by ${owner}`);

  // Mark NFT as burned
  const nftId = `${chainId}_${contractAddress}_${tokenId}`;
  const nft = await context.NFT.get(nftId);

  if (nft) {
    context.NFT.set({
      ...nft,
      burned: true,
      updatedAt: timestamp,
    });
  }

  // Update user stats
  const userId = owner.toLowerCase();
  const user = await context.User.get(userId);

  if (user) {
    context.User.set({
      ...user,
      totalBurned: user.totalBurned + 1,
      lastActivity: timestamp,
    });
  }

  // Update platform stats
  const statsId = `stats_${chainId}`;
  const stats = await context.PlatformStats.get(statsId);

  if (stats) {
    context.PlatformStats.set({
      ...stats,
      totalBurned: stats.totalBurned + 1,
      lastUpdated: timestamp,
    });
  }
});
