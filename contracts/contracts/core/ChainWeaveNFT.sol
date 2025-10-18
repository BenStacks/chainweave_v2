// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "../interfaces/IChainWeaveNFT.sol";

/**
 * @title ChainWeaveNFT
 * @notice Enterprise-grade AI-powered NFT contract for ChainWeave AI platform
 * @dev Deployed identically on Ethereum Sepolia (11155111) and Monad Testnet (10143)
 *
 * @custom:security-contact security@chainweave.ai
 * @custom:deployment-chains ethereum-sepolia, monad-testnet
 *
 * Architecture Philosophy:
 * - Authentication is handled OFF-CHAIN (frontend/backend)
 * - Contract is agnostic to login method (MetaMask/Social)
 * - Delegation-friendly for gasless minting
 * - Optimized for cross-chain indexing via Envio
 *
 * Key Features:
 * - ERC-721 compliant with URI storage
 * - Enumerable for easy querying
 * - Pausable for emergency stops
 * - ReentrancyGuard for security
 * - Custom errors for gas efficiency
 * - Comprehensive events for indexing
 *
 * @author ChainWeave AI Team
 * @notice Optimized for MetaMask Delegation Toolkit integration
 */
contract ChainWeaveNFT is
    ERC721URIStorage,
    ERC721Enumerable,
    Ownable,
    ReentrancyGuard,
    Pausable,
    IChainWeaveNFT
{
    // ============ STATE VARIABLES ============

    /// @notice Token ID counter (starts at 1 for gas efficiency)
    uint256 private _nextTokenId = 1;

    /// @notice Minting fee (0 for gasless via delegation)
    uint256 public mintFee;

    /// @notice Maximum batch size for batch minting
    uint256 public constant MAX_BATCH_SIZE = 50;

    /// @notice Platform statistics
    uint256 public totalMinted;
    uint256 public totalBurned;

    /// @notice Mapping to track user's minted NFTs
    mapping(address => uint256[]) private _userTokens;

    /// @notice Mapping to track if metadata can be updated
    mapping(uint256 => bool) private _metadataFrozen;

    // ============ CONSTRUCTOR ============

    /**
     * @notice Initialize ChainWeaveNFT contract
     * @param initialOwner Address of the contract owner
     * @dev Sets mint fee to 0 for gasless experience
     */
    constructor(
        address initialOwner
    )
        ERC721("ChainWeave AI NFT", "CWAI")
        Ownable(initialOwner)
    {
        mintFee = 0; // Free minting (gas covered by delegation)
    }

    // ============ CORE MINTING FUNCTIONS ============

    /**
     * @notice Mint a new AI-generated NFT
     * @param to Address that will receive the NFT
     * @param uri IPFS or HTTP URI containing NFT metadata
     * @return tokenId The ID of the newly minted NFT
     *
     * @dev This function is delegation-friendly - no authentication logic
     * @dev Can be called directly or via delegation redemption
     * @dev Emits NFTMinted event for Envio indexing
     */
    function mintNFT(
        address to,
        string memory uri
    )
        external
        payable
        override
        nonReentrant
        whenNotPaused
        returns (uint256)
    {
        // Validations
        if (to == address(0)) revert ChainWeave__MintToZeroAddress();
        if (bytes(uri).length == 0) revert ChainWeave__EmptyTokenURI();
        if (msg.value < mintFee) {
            revert ChainWeave__InsufficientMintFee(mintFee, msg.value);
        }

        // Get token ID and increment
        uint256 tokenId = _nextTokenId++;

        // Mint NFT
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        // Track user's tokens
        _userTokens[to].push(tokenId);

        // Update statistics
        unchecked {
            totalMinted++;
        }

        // Emit event for indexing
        emit NFTMinted(tokenId, to, uri, block.timestamp);

        // Refund excess payment
        if (msg.value > mintFee) {
            _refundExcess(msg.value - mintFee);
        }

        return tokenId;
    }

    /**
     * @notice Batch mint multiple NFTs for gas efficiency
     * @param to Address that will receive the NFTs
     * @param uris Array of metadata URIs
     * @return tokenIds Array of newly minted token IDs
     *
     * @dev Optimized for minting multiple NFTs in one transaction
     * @dev Maximum batch size enforced for gas safety
     */
    function batchMintNFT(
        address to,
        string[] memory uris
    )
        external
        payable
        override
        nonReentrant
        whenNotPaused
        returns (uint256[] memory)
    {
        uint256 batchSize = uris.length;

        // Validations
        if (to == address(0)) revert ChainWeave__MintToZeroAddress();
        if (batchSize == 0) revert ChainWeave__EmptyTokenURI();
        if (batchSize > MAX_BATCH_SIZE) {
            revert ChainWeave__BatchTooLarge(batchSize, MAX_BATCH_SIZE);
        }

        uint256 totalFee = mintFee * batchSize;
        if (msg.value < totalFee) {
            revert ChainWeave__InsufficientMintFee(totalFee, msg.value);
        }

        uint256[] memory tokenIds = new uint256[](batchSize);

        for (uint256 i = 0; i < batchSize; ) {
            if (bytes(uris[i]).length == 0) {
                revert ChainWeave__EmptyTokenURI();
            }

            uint256 tokenId = _nextTokenId++;

            _safeMint(to, tokenId);
            _setTokenURI(tokenId, uris[i]);

            _userTokens[to].push(tokenId);
            tokenIds[i] = tokenId;

            emit NFTMinted(tokenId, to, uris[i], block.timestamp);

            unchecked {
                i++;
            }
        }

        // Update statistics
        unchecked {
            totalMinted += batchSize;
        }

        // Refund excess payment
        if (msg.value > totalFee) {
            _refundExcess(msg.value - totalFee);
        }

        return tokenIds;
    }

    // ============ NFT MANAGEMENT FUNCTIONS ============

    /**
     * @notice Burn an NFT
     * @param tokenId ID of the token to burn
     *
     * @dev Only token owner can burn their NFT
     * @dev Updates total burned count for statistics
     */
    function burn(uint256 tokenId) external override {
        if (ownerOf(tokenId) != msg.sender) {
            revert ChainWeave__NotTokenOwner(msg.sender, tokenId);
        }

        _burn(tokenId);

        unchecked {
            totalBurned++;
        }

        emit NFTBurned(tokenId, msg.sender, block.timestamp);
    }

    /**
     * @notice Update metadata URI for a token
     * @param tokenId ID of the token
     * @param newUri New metadata URI
     *
     * @dev Only token owner can update metadata
     * @dev Cannot update if metadata is frozen
     */
    function updateTokenURI(
        uint256 tokenId,
        string memory newUri
    ) external override {
        if (ownerOf(tokenId) != msg.sender) {
            revert ChainWeave__NotTokenOwner(msg.sender, tokenId);
        }
        if (bytes(newUri).length == 0) revert ChainWeave__EmptyTokenURI();
        if (_metadataFrozen[tokenId]) revert("ChainWeave: metadata frozen");

        _setTokenURI(tokenId, newUri);

        emit MetadataUpdated(tokenId, newUri);
    }

    /**
     * @notice Freeze metadata for a token (permanent)
     * @param tokenId ID of the token
     *
     * @dev Only token owner can freeze metadata
     * @dev Once frozen, metadata cannot be updated
     */
    function freezeMetadata(uint256 tokenId) external {
        if (ownerOf(tokenId) != msg.sender) {
            revert ChainWeave__NotTokenOwner(msg.sender, tokenId);
        }

        _metadataFrozen[tokenId] = true;
    }

    // ============ VIEW FUNCTIONS ============

    /**
     * @notice Get all token IDs owned by an address
     * @param owner Address to query
     * @return Array of token IDs
     *
     * @dev Optimized for frontend queries
     * @dev Use with pagination for large collections
     */
    function tokensOfOwner(
        address owner
    ) external view override returns (uint256[] memory) {
        return _userTokens[owner];
    }

    /**
     * @notice Get total supply of minted NFTs (including burned)
     * @return Total number of NFTs ever minted
     */
    function totalSupply()
        public
        view
        override(ERC721Enumerable, IChainWeaveNFT)
        returns (uint256)
    {
        return _nextTokenId - 1;
    }

    /**
     * @notice Get current supply (minted - burned)
     * @return Current circulating supply
     */
    function currentSupply() external view override returns (uint256) {
        return totalMinted - totalBurned;
    }

    /**
     * @notice Get next token ID that will be minted
     * @return Next token ID
     */
    function getNextTokenId() external view override returns (uint256) {
        return _nextTokenId;
    }

    /**
     * @notice Check if metadata is frozen for a token
     * @param tokenId ID of the token
     * @return True if metadata is frozen
     */
    function isMetadataFrozen(uint256 tokenId) external view returns (bool) {
        return _metadataFrozen[tokenId];
    }

    // ============ ADMIN FUNCTIONS ============

    /**
     * @notice Set minting fee
     * @param newFee New fee in wei
     *
     * @dev Only owner can set fee
     * @dev Recommended to keep at 0 for gasless experience
     */
    function setMintFee(uint256 newFee) external override onlyOwner {
        uint256 oldFee = mintFee;
        mintFee = newFee;
        emit MintFeeUpdated(oldFee, newFee);
    }

    /**
     * @notice Pause contract (emergency stop)
     *
     * @dev Only owner can pause
     * @dev Prevents minting when paused
     */
    function pause() external override onlyOwner {
        _pause();
        emit ContractPaused(msg.sender);
    }

    /**
     * @notice Unpause contract
     *
     * @dev Only owner can unpause
     */
    function unpause() external override onlyOwner {
        _unpause();
        emit ContractUnpaused(msg.sender);
    }

    /**
     * @notice Withdraw accumulated fees
     *
     * @dev Only owner can withdraw
     * @dev Transfers entire balance to owner
     */
    function withdrawFees() external override onlyOwner {
        uint256 balance = address(this).balance;
        if (balance == 0) revert ChainWeave__NoFeesToWithdraw();

        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "ChainWeave: withdrawal failed");
    }

    // ============ INTERNAL FUNCTIONS ============

    /**
     * @notice Refund excess payment to sender
     * @param amount Amount to refund
     */
    function _refundExcess(uint256 amount) private {
        if (amount > 0) {
            (bool success, ) = payable(msg.sender).call{value: amount}("");
            require(success, "ChainWeave: refund failed");
        }
    }

    // ============ REQUIRED OVERRIDES ============

    /**
     * @dev Override required by Solidity for multiple inheritance
     */
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override(ERC721, ERC721Enumerable) returns (address) {
        return super._update(to, tokenId, auth);
    }

    /**
     * @dev Override required by Solidity for multiple inheritance
     */
    function _increaseBalance(
        address account,
        uint128 value
    ) internal override(ERC721, ERC721Enumerable) {
        super._increaseBalance(account, value);
    }

    /**
     * @dev Override required by Solidity for multiple inheritance
     */
    function tokenURI(
        uint256 tokenId
    ) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    /**
     * @dev Override required by Solidity for multiple inheritance
     */
    function supportsInterface(
        bytes4 interfaceId
    )
        public
        view
        override(ERC721URIStorage, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    // ============ RECEIVE FUNCTION ============

    /**
     * @notice Receive function to accept ETH
     */
    receive() external payable {}
}
