import { ethers } from "hardhat";
import { ChainWeaveNFT } from "../../typechain-types";

/**
 * Deployment script for ChainWeaveNFT on Ethereum Sepolia
 *
 * Usage:
 * npx hardhat run scripts/deploy/deploy-ethereum.ts --network ethereum_sepolia
 */

async function main() {
  console.log("\n🚀 Starting deployment to Ethereum Sepolia...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  const deployerAddress = await deployer.getAddress();

  console.log("📝 Deployment Details:");
  console.log("   Network: Ethereum Sepolia (Chain ID: 11155111)");
  console.log("   Deployer:", deployerAddress);
  console.log("   Balance:", ethers.formatEther(await ethers.provider.getBalance(deployerAddress)), "ETH\n");

  // Deploy ChainWeaveNFT
  console.log("📦 Deploying ChainWeaveNFT contract...");

  const ChainWeaveNFT = await ethers.getContractFactory("ChainWeaveNFT");
  const chainweaveNFT = await ChainWeaveNFT.deploy(deployerAddress);

  await chainweaveNFT.waitForDeployment();
  const contractAddress = await chainweaveNFT.getAddress();

  console.log("✅ ChainWeaveNFT deployed successfully!");
  console.log("   Contract Address:", contractAddress);
  console.log("   Transaction Hash:", chainweaveNFT.deploymentTransaction()?.hash);

  // Verify initial configuration
  console.log("\n🔍 Verifying initial configuration...");
  const mintFee = await chainweaveNFT.mintFee();
  const name = await chainweaveNFT.name();
  const symbol = await chainweaveNFT.symbol();
  const owner = await chainweaveNFT.owner();

  console.log("   Name:", name);
  console.log("   Symbol:", symbol);
  console.log("   Mint Fee:", ethers.formatEther(mintFee), "ETH");
  console.log("   Owner:", owner);
  console.log("   Initial Supply:", await chainweaveNFT.totalSupply());

  // Save deployment info
  const deploymentInfo = {
    network: "ethereum_sepolia",
    chainId: 11155111,
    contractAddress: contractAddress,
    deployer: deployerAddress,
    deploymentTime: new Date().toISOString(),
    transactionHash: chainweaveNFT.deploymentTransaction()?.hash,
    blockNumber: chainweaveNFT.deploymentTransaction()?.blockNumber,
    name: name,
    symbol: symbol,
    mintFee: mintFee.toString(),
  };

  console.log("\n💾 Deployment Summary:");
  console.log(JSON.stringify(deploymentInfo, null, 2));

  console.log("\n📋 Next Steps:");
  console.log("   1. Verify contract on Etherscan:");
  console.log(`      npx hardhat verify --network ethereum_sepolia ${contractAddress} ${deployerAddress}`);
  console.log("   2. Update frontend/backend with contract address");
  console.log("   3. Update Envio config with contract address");
  console.log("   4. Test minting functionality\n");

  // Save to file
  const fs = require("fs");
  const deploymentPath = "./deployments/ethereum-sepolia.json";
  fs.mkdirSync("./deployments", { recursive: true });
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`   Deployment info saved to: ${deploymentPath}\n`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
