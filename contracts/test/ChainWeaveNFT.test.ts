import "@nomicfoundation/hardhat-chai-matchers";

import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { expect } from "chai";
import { ethers } from "hardhat";

import { ChainWeaveNFT } from "../typechain-types";

describe("ChainWeaveNFT", function () {
  let chainweaveNFT: ChainWeaveNFT;
  let owner: HardhatEthersSigner;
  let user1: HardhatEthersSigner;
  let user2: HardhatEthersSigner;
  let delegatedMinter: HardhatEthersSigner;

  const SAMPLE_TOKEN_URI = "ipfs://QmTest123456789";
  const SAMPLE_TOKEN_URI_2 = "https://example.com/metadata/2.json";

  beforeEach(async function () {
    // Get signers (ethers v6 syntax)
    [owner, user1, user2, delegatedMinter] = await ethers.getSigners();

    // Deploy contract (ethers v6 syntax)
    const ChainWeaveNFTFactory = await ethers.getContractFactory(
      "ChainWeaveNFT"
    );
    const contract = await ChainWeaveNFTFactory.deploy(owner.address);
    await contract.waitForDeployment();
    chainweaveNFT = contract as unknown as ChainWeaveNFT;
  });

  describe("Deployment", function () {
    it("Should set the correct name and symbol", async function () {
      expect(await chainweaveNFT.name()).to.equal("ChainWeave AI NFT");
      expect(await chainweaveNFT.symbol()).to.equal("CWAI");
    });

    it("Should set the correct owner", async function () {
      expect(await chainweaveNFT.owner()).to.equal(owner.address);
    });

    it("Should initialize with mint fee of 0", async function () {
      expect(await chainweaveNFT.mintFee()).to.equal(0);
    });

    it("Should start token IDs at 1", async function () {
      expect(await chainweaveNFT.getNextTokenId()).to.equal(1);
    });

    it("Should initialize statistics at 0", async function () {
      expect(await chainweaveNFT.totalMinted()).to.equal(0);
      expect(await chainweaveNFT.totalBurned()).to.equal(0);
      expect(await chainweaveNFT.currentSupply()).to.equal(0);
    });
  });

  describe("Minting", function () {
    describe("Single Mint", function () {
      it("Should mint NFT to specified address", async function () {
        await chainweaveNFT
          .connect(user1)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI);

        expect(await chainweaveNFT.ownerOf(1)).to.equal(user1.address);
        expect(await chainweaveNFT.tokenURI(1)).to.equal(SAMPLE_TOKEN_URI);
      });

      it("Should increment token ID counter", async function () {
        await chainweaveNFT
          .connect(user1)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI);
        expect(await chainweaveNFT.getNextTokenId()).to.equal(2);

        await chainweaveNFT
          .connect(user2)
          .mintNFT(user2.address, SAMPLE_TOKEN_URI_2);
        expect(await chainweaveNFT.getNextTokenId()).to.equal(3);
      });

      it("Should update statistics correctly", async function () {
        await chainweaveNFT
          .connect(user1)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI);

        expect(await chainweaveNFT.totalMinted()).to.equal(1);
        expect(await chainweaveNFT.currentSupply()).to.equal(1);
        expect(await chainweaveNFT.totalSupply()).to.equal(1);
      });

      it("Should track user's tokens", async function () {
        await chainweaveNFT
          .connect(user1)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI);
        await chainweaveNFT
          .connect(user1)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI_2);

        const userTokens = await chainweaveNFT.tokensOfOwner(user1.address);
        expect(userTokens.length).to.equal(2);
        expect(userTokens[0]).to.equal(1);
        expect(userTokens[1]).to.equal(2);
      });

      it("Should emit NFTMinted event", async function () {
        const tx = await chainweaveNFT
          .connect(user1)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI);
        const receipt = await tx.wait();
        const block = await ethers.provider.getBlock(receipt!.blockNumber);

        await expect(tx)
          .to.emit(chainweaveNFT, "NFTMinted")
          .withArgs(1, user1.address, SAMPLE_TOKEN_URI, block!.timestamp);
      });

      it("Should revert if minting to zero address", async function () {
        await expect(
          chainweaveNFT
            .connect(user1)
            .mintNFT(ethers.ZeroAddress, SAMPLE_TOKEN_URI)
        ).to.be.revertedWithCustomError(
          chainweaveNFT,
          "ChainWeave__MintToZeroAddress"
        );
      });

      it("Should revert if token URI is empty", async function () {
        await expect(
          chainweaveNFT.connect(user1).mintNFT(user1.address, "")
        ).to.be.revertedWithCustomError(
          chainweaveNFT,
          "ChainWeave__EmptyTokenURI"
        );
      });
    });

    describe("Batch Mint", function () {
      it("Should batch mint multiple NFTs", async function () {
        const tokenURIs = [
          "ipfs://QmTest1",
          "ipfs://QmTest2",
          "ipfs://QmTest3",
        ];

        await chainweaveNFT
          .connect(user1)
          .batchMintNFT(user1.address, tokenURIs);

        expect(await chainweaveNFT.ownerOf(1)).to.equal(user1.address);
        expect(await chainweaveNFT.ownerOf(2)).to.equal(user1.address);
        expect(await chainweaveNFT.ownerOf(3)).to.equal(user1.address);

        expect(await chainweaveNFT.tokenURI(1)).to.equal(tokenURIs[0]);
        expect(await chainweaveNFT.tokenURI(2)).to.equal(tokenURIs[1]);
        expect(await chainweaveNFT.tokenURI(3)).to.equal(tokenURIs[2]);
      });

      it("Should update statistics correctly after batch mint", async function () {
        const tokenURIs = [
          "ipfs://QmTest1",
          "ipfs://QmTest2",
          "ipfs://QmTest3",
        ];

        await chainweaveNFT
          .connect(user1)
          .batchMintNFT(user1.address, tokenURIs);

        expect(await chainweaveNFT.totalMinted()).to.equal(3);
        expect(await chainweaveNFT.currentSupply()).to.equal(3);
      });

      it("Should revert if batch size exceeds maximum", async function () {
        const tokenURIs = new Array(51).fill("ipfs://QmTest");

        await expect(
          chainweaveNFT.connect(user1).batchMintNFT(user1.address, tokenURIs)
        ).to.be.revertedWithCustomError(
          chainweaveNFT,
          "ChainWeave__BatchTooLarge"
        );
      });

      it("Should revert if any URI in batch is empty", async function () {
        const tokenURIs = ["ipfs://QmTest1", "", "ipfs://QmTest3"];

        await expect(
          chainweaveNFT.connect(user1).batchMintNFT(user1.address, tokenURIs)
        ).to.be.revertedWithCustomError(
          chainweaveNFT,
          "ChainWeave__EmptyTokenURI"
        );
      });
    });

    describe("Delegation-Friendly Minting", function () {
      it("Should allow any address to mint on behalf of user (delegation scenario)", async function () {
        await chainweaveNFT
          .connect(delegatedMinter)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI);

        expect(await chainweaveNFT.ownerOf(1)).to.equal(user1.address);
        expect(await chainweaveNFT.tokenURI(1)).to.equal(SAMPLE_TOKEN_URI);
      });

      it("Should work with mint fee of 0 (gasless via delegation)", async function () {
        expect(await chainweaveNFT.mintFee()).to.equal(0);

        await chainweaveNFT
          .connect(delegatedMinter)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI);

        expect(await chainweaveNFT.ownerOf(1)).to.equal(user1.address);
      });
    });
  });

  describe("Burning", function () {
    beforeEach(async function () {
      await chainweaveNFT
        .connect(user1)
        .mintNFT(user1.address, SAMPLE_TOKEN_URI);
    });

    it("Should allow owner to burn their NFT", async function () {
      await chainweaveNFT.connect(user1).burn(1);

      await expect(chainweaveNFT.ownerOf(1)).to.be.revertedWithCustomError(
        chainweaveNFT,
        "ERC721NonexistentToken"
      );
    });

    it("Should update statistics after burning", async function () {
      await chainweaveNFT.connect(user1).burn(1);

      expect(await chainweaveNFT.totalBurned()).to.equal(1);
      expect(await chainweaveNFT.currentSupply()).to.equal(0);
      expect(await chainweaveNFT.totalMinted()).to.equal(1);
    });

    it("Should emit NFTBurned event", async function () {
      await expect(chainweaveNFT.connect(user1).burn(1)).to.emit(
        chainweaveNFT,
        "NFTBurned"
      );
    });

    it("Should revert if non-owner tries to burn", async function () {
      await expect(
        chainweaveNFT.connect(user2).burn(1)
      ).to.be.revertedWithCustomError(
        chainweaveNFT,
        "ChainWeave__NotTokenOwner"
      );
    });
  });

  describe("Metadata Management", function () {
    beforeEach(async function () {
      await chainweaveNFT
        .connect(user1)
        .mintNFT(user1.address, SAMPLE_TOKEN_URI);
    });

    it("Should allow owner to update token URI", async function () {
      const newURI = "ipfs://QmNewHash";

      await chainweaveNFT.connect(user1).updateTokenURI(1, newURI);

      expect(await chainweaveNFT.tokenURI(1)).to.equal(newURI);
    });

    it("Should emit MetadataUpdated event", async function () {
      const newURI = "ipfs://QmNewHash";

      await expect(chainweaveNFT.connect(user1).updateTokenURI(1, newURI))
        .to.emit(chainweaveNFT, "MetadataUpdated")
        .withArgs(1, newURI);
    });

    it("Should revert if non-owner tries to update", async function () {
      await expect(
        chainweaveNFT.connect(user2).updateTokenURI(1, "ipfs://QmNewHash")
      ).to.be.revertedWithCustomError(
        chainweaveNFT,
        "ChainWeave__NotTokenOwner"
      );
    });

    it("Should allow owner to freeze metadata", async function () {
      await chainweaveNFT.connect(user1).freezeMetadata(1);

      expect(await chainweaveNFT.isMetadataFrozen(1)).to.be.true;
    });

    it("Should prevent updates after freezing", async function () {
      await chainweaveNFT.connect(user1).freezeMetadata(1);

      await expect(
        chainweaveNFT.connect(user1).updateTokenURI(1, "ipfs://QmNewHash")
      ).to.be.revertedWith("ChainWeave: metadata frozen");
    });
  });

  describe("Admin Functions", function () {
    describe("Mint Fee", function () {
      it("Should allow owner to set mint fee", async function () {
        const newFee = ethers.parseEther("0.01");

        await chainweaveNFT.connect(owner).setMintFee(newFee);

        expect(await chainweaveNFT.mintFee()).to.equal(newFee);
      });

      it("Should emit MintFeeUpdated event", async function () {
        const newFee = ethers.parseEther("0.01");

        await expect(chainweaveNFT.connect(owner).setMintFee(newFee))
          .to.emit(chainweaveNFT, "MintFeeUpdated")
          .withArgs(0, newFee);
      });

      it("Should revert if non-owner tries to set fee", async function () {
        await expect(
          chainweaveNFT.connect(user1).setMintFee(ethers.parseEther("0.01"))
        ).to.be.revertedWithCustomError(
          chainweaveNFT,
          "OwnableUnauthorizedAccount"
        );
      });

      it("Should require payment when mint fee is set", async function () {
        const fee = ethers.parseEther("0.01");
        await chainweaveNFT.connect(owner).setMintFee(fee);

        await expect(
          chainweaveNFT.connect(user1).mintNFT(user1.address, SAMPLE_TOKEN_URI)
        ).to.be.revertedWithCustomError(
          chainweaveNFT,
          "ChainWeave__InsufficientMintFee"
        );
      });

      it("Should accept correct payment and mint", async function () {
        const fee = ethers.parseEther("0.01");
        await chainweaveNFT.connect(owner).setMintFee(fee);

        await chainweaveNFT
          .connect(user1)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI, {
            value: fee,
          });

        expect(await chainweaveNFT.ownerOf(1)).to.equal(user1.address);
      });
    });

    describe("Pause Functionality", function () {
      it("Should allow owner to pause contract", async function () {
        await chainweaveNFT.connect(owner).pause();

        expect(await chainweaveNFT.paused()).to.be.true;
      });

      it("Should emit ContractPaused event", async function () {
        await expect(chainweaveNFT.connect(owner).pause())
          .to.emit(chainweaveNFT, "ContractPaused")
          .withArgs(owner.address);
      });

      it("Should prevent minting when paused", async function () {
        await chainweaveNFT.connect(owner).pause();

        await expect(
          chainweaveNFT.connect(user1).mintNFT(user1.address, SAMPLE_TOKEN_URI)
        ).to.be.revertedWithCustomError(chainweaveNFT, "EnforcedPause");
      });

      it("Should allow owner to unpause", async function () {
        await chainweaveNFT.connect(owner).pause();
        await chainweaveNFT.connect(owner).unpause();

        expect(await chainweaveNFT.paused()).to.be.false;
      });

      it("Should allow minting after unpause", async function () {
        await chainweaveNFT.connect(owner).pause();
        await chainweaveNFT.connect(owner).unpause();

        await chainweaveNFT
          .connect(user1)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI);

        expect(await chainweaveNFT.ownerOf(1)).to.equal(user1.address);
      });
    });

    describe("Fee Withdrawal", function () {
      it("Should allow owner to withdraw fees", async function () {
        const fee = ethers.parseEther("0.01");
        await chainweaveNFT.connect(owner).setMintFee(fee);

        await chainweaveNFT
          .connect(user1)
          .mintNFT(user1.address, SAMPLE_TOKEN_URI, {
            value: fee,
          });

        const balanceBefore = await ethers.provider.getBalance(owner.address);
        const tx = await chainweaveNFT.connect(owner).withdrawFees();
        const receipt = await tx.wait();
        const balanceAfter = await ethers.provider.getBalance(owner.address);

        const gasUsed = receipt!.gasUsed * receipt!.gasPrice;

        expect(balanceAfter - balanceBefore + gasUsed).to.equal(fee);
      });

      it("Should revert if no fees to withdraw", async function () {
        await expect(
          chainweaveNFT.connect(owner).withdrawFees()
        ).to.be.revertedWithCustomError(
          chainweaveNFT,
          "ChainWeave__NoFeesToWithdraw"
        );
      });
    });
  });

  describe("ERC-721 Compliance", function () {
    beforeEach(async function () {
      await chainweaveNFT
        .connect(user1)
        .mintNFT(user1.address, SAMPLE_TOKEN_URI);
    });

    it("Should support ERC-721 interface", async function () {
      expect(await chainweaveNFT.supportsInterface("0x80ac58cd")).to.be.true;
    });

    it("Should allow transfers", async function () {
      await chainweaveNFT
        .connect(user1)
        .transferFrom(user1.address, user2.address, 1);

      expect(await chainweaveNFT.ownerOf(1)).to.equal(user2.address);
    });

    it("Should allow approvals", async function () {
      await chainweaveNFT.connect(user1).approve(user2.address, 1);

      expect(await chainweaveNFT.getApproved(1)).to.equal(user2.address);
    });

    it("Should return correct balance", async function () {
      expect(await chainweaveNFT.balanceOf(user1.address)).to.equal(1);

      await chainweaveNFT
        .connect(user1)
        .mintNFT(user1.address, SAMPLE_TOKEN_URI_2);

      expect(await chainweaveNFT.balanceOf(user1.address)).to.equal(2);
    });
  });
});
