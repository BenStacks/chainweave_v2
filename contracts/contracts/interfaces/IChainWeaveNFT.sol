// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/**
 * @title IChainWeaveNFT
 * @notice Interface for ChainWeave AI NFT contract
 * @dev Defines the core functionality for AI-powered NFT minting and management
 */
interface IChainWeaveNFT {
    // ============ EVENTS ============

    /**
     * @notice Emitted when a new NFT is minted
     * @param tokenId The ID of the minted token
     * @param owner The address that received the NFT
     * @param tokenURI The metadata URI for the NFT
     * @param timestamp The block timestamp when minted
     */
    event NFTMinted(
        uint256 indexed tokenId,
        address indexed owner,
        string tokenURI,
        uint256 timestamp
    );

    /**
     * @notice Emitted when an NFT is burned
     * @param tokenId The ID of the burned token
     * @param owner The address that owned the NFT
     * @param timestamp The block timestamp when burned
     */
    event NFTBurned(
        uint256 indexed tokenId,
        address indexed owner,
        uint256 timestamp
    );

    /**
     * @notice Emitted when mint fee is updated
     * @param oldFee The previous fee amount
     * @param newFee The new fee amount
     */
    event MintFeeUpdated(uint256 oldFee, uint256 newFee);

    /**
     * @notice Emitted when token metadata is updated
     * @param tokenId The ID of the token
     * @param newTokenURI The new metadata URI
     */
    event MetadataUpdated(uint256 indexed tokenId, string newTokenURI);

    /**
     * @notice Emitted when contract is paused
     */
    event ContractPaused(address indexed by);

    /**
     * @notice Emitted when contract is unpaused
     */
    event ContractUnpaused(address indexed by);

    // ============ ERRORS ============

    error ChainWeave__MintToZeroAddress();
    error ChainWeave__EmptyTokenURI();
    error ChainWeave__InsufficientMintFee(uint256 required, uint256 provided);
    error ChainWeave__NotTokenOwner(address caller, uint256 tokenId);
    error ChainWeave__BatchTooLarge(uint256 size, uint256 maxSize);
    error ChainWeave__ContractPaused();
    error ChainWeave__NoFeesToWithdraw();

    // ============ CORE FUNCTIONS ============

    /**
     * @notice Mint a new AI-generated NFT
     * @param to Address that will receive the NFT
     * @param tokenURI IPFS or HTTP URI containing NFT metadata
     * @return tokenId The ID of the newly minted NFT
     */
    function mintNFT(
        address to,
        string memory tokenURI
    ) external payable returns (uint256 tokenId);

    /**
     * @notice Batch mint multiple NFTs
     * @param to Address that will receive the NFTs
     * @param tokenURIs Array of metadata URIs
     * @return tokenIds Array of newly minted token IDs
     */
    function batchMintNFT(
        address to,
        string[] memory tokenURIs
    ) external payable returns (uint256[] memory tokenIds);

    /**
     * @notice Burn an NFT
     * @param tokenId ID of the token to burn
     */
    function burn(uint256 tokenId) external;

    /**
     * @notice Update metadata URI for a token
     * @param tokenId ID of the token
     * @param newTokenURI New metadata URI
     */
    function updateTokenURI(uint256 tokenId, string memory newTokenURI) external;

    // ============ VIEW FUNCTIONS ============

    /**
     * @notice Get all token IDs owned by an address
     * @param owner Address to query
     * @return Array of token IDs
     */
    function tokensOfOwner(
        address owner
    ) external view returns (uint256[] memory);

    /**
     * @notice Get total supply of minted NFTs (including burned)
     * @return Total number of NFTs ever minted
     */
    function totalSupply() external view returns (uint256);

    /**
     * @notice Get current supply (minted - burned)
     * @return Current circulating supply
     */
    function currentSupply() external view returns (uint256);

    /**
     * @notice Get next token ID that will be minted
     * @return Next token ID
     */
    function getNextTokenId() external view returns (uint256);

    /**
     * @notice Get current mint fee
     * @return Current fee in wei
     */
    function mintFee() external view returns (uint256);

    // ============ ADMIN FUNCTIONS ============

    /**
     * @notice Set minting fee
     * @param newFee New fee in wei
     */
    function setMintFee(uint256 newFee) external;

    /**
     * @notice Pause contract
     */
    function pause() external;

    /**
     * @notice Unpause contract
     */
    function unpause() external;

    /**
     * @notice Withdraw accumulated fees
     */
    function withdrawFees() external;
}
