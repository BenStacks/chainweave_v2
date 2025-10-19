import { ethers } from "hardhat";
import { ChainWeaveNFT } from "../../typechain-types";

/**
 * Deployment script for ChainWeaveNFT on Monad Testnet
 *
 * Usage:
 * npx hardhat run scripts/deploy/deploy-monad.ts --network monad_testnet
 */

async function main() {
  console.log("\n🚀 Starting deployment to Monad Testnet...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  const deployerAddress = await deployer.getAddress();

  console.log("📝 Deployment Details:");
  console.log("   Network: Monad Testnet (Chain ID: 10143)");
  console.log("   Deployer:", deployerAddress);
  console.log("   Balance:", ethers.formatEther(await ethers.provider.getBalance(deployerAddress)), "MON\n");

  // Deploy ChainWeaveNFT
  console.log("📦 Deploying ChainWeaveNFT contract...");

  const ChainWeaveNFT = await ethers.getContractFactory("ChainWeaveNFT");

  // Get current gas price and increase it slightly
  const feeData = await ethers.provider.getFeeData();
  const gasPrice = feeData.gasPrice ? (feeData.gasPrice * 120n) / 100n : undefined; // 20% higher

  console.log("   Gas Price:", gasPrice ? ethers.formatUnits(gasPrice, "gwei") : "auto", "Gwei");

  const chainweaveNFT = await ChainWeaveNFT.deploy(deployerAddress, {
    gasPrice: gasPrice,
    gasLimit: 3000000, // Reduced gas limit
  });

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
  console.log("   Mint Fee:", ethers.formatEther(mintFee), "MON");
  console.log("   Owner:", owner);
  console.log("   Initial Supply:", await chainweaveNFT.totalSupply());

  // Save deployment info
  const deploymentInfo = {
    network: "monad_testnet",
    chainId: 10143,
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
  console.log("   1. Verify contract on MonadExplorer:");
  console.log(`      Visit: https://testnet.monadexplorer.com/address/${contractAddress}`);
  console.log("   2. Update frontend/backend with contract address");
  console.log("   3. Update Envio config with contract address");
  console.log("   4. Test minting functionality\n");

  // Save to file
  const fs = require("fs");
  const deploymentPath = "./deployments/monad-testnet.json";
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
