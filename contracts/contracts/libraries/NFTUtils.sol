// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/**
 * @title NFTUtils
 * @notice Utility library for NFT-related operations
 * @dev Provides helper functions for NFT validation and formatting
 */
library NFTUtils {
    // ============ ERRORS ============

    error NFTUtils__InvalidTokenURI();
    error NFTUtils__InvalidAddress();
    error NFTUtils__ArrayLengthMismatch();

    // ============ CONSTANTS ============

    /// @notice Maximum length for token URI
    uint256 public constant MAX_TOKEN_URI_LENGTH = 2048;

    /// @notice Supported URI schemes
    bytes7 public constant IPFS_SCHEME = bytes7("ipfs://");
    bytes8 public constant HTTPS_SCHEME = bytes8("https://");
    bytes7 public constant HTTP_SCHEME = bytes7("http://");

    // ============ VALIDATION FUNCTIONS ============

    /**
     * @notice Validate a token URI
     * @param tokenURI The URI to validate
     * @return bool True if valid, reverts otherwise
     */
    function validateTokenURI(string memory tokenURI) internal pure returns (bool) {
        bytes memory uriBytes = bytes(tokenURI);

        // Check if empty
        if (uriBytes.length == 0) {
            revert NFTUtils__InvalidTokenURI();
        }

        // Check maximum length
        if (uriBytes.length > MAX_TOKEN_URI_LENGTH) {
            revert NFTUtils__InvalidTokenURI();
        }

        // Check for supported schemes
        bool hasValidScheme = false;

        if (uriBytes.length >= 7) {
            bytes7 scheme7 = bytes7(uriBytes[0]) |
                (bytes7(uriBytes[1]) >> 8) |
                (bytes7(uriBytes[2]) >> 16) |
                (bytes7(uriBytes[3]) >> 24) |
                (bytes7(uriBytes[4]) >> 32) |
                (bytes7(uriBytes[5]) >> 40) |
                (bytes7(uriBytes[6]) >> 48);

            if (
                scheme7 == IPFS_SCHEME ||
                scheme7 == HTTP_SCHEME
            ) {
                hasValidScheme = true;
            }
        }

        if (!hasValidScheme && uriBytes.length >= 8) {
            bytes8 scheme8 = bytes8(uriBytes[0]) |
                (bytes8(uriBytes[1]) >> 8) |
                (bytes8(uriBytes[2]) >> 16) |
                (bytes8(uriBytes[3]) >> 24) |
                (bytes8(uriBytes[4]) >> 32) |
                (bytes8(uriBytes[5]) >> 40) |
                (bytes8(uriBytes[6]) >> 48) |
                (bytes8(uriBytes[7]) >> 56);

            if (scheme8 == HTTPS_SCHEME) {
                hasValidScheme = true;
            }
        }

        if (!hasValidScheme) {
            revert NFTUtils__InvalidTokenURI();
        }

        return true;
    }

    /**
     * @notice Validate an address is not zero
     * @param addr The address to validate
     * @return bool True if valid, reverts otherwise
     */
    function validateAddress(address addr) internal pure returns (bool) {
        if (addr == address(0)) {
            revert NFTUtils__InvalidAddress();
        }
        return true;
    }

    /**
     * @notice Validate batch minting parameters
     * @param recipients Array of recipient addresses
     * @param tokenURIs Array of token URIs
     * @return bool True if valid, reverts otherwise
     */
    function validateBatchMint(
        address[] memory recipients,
        string[] memory tokenURIs
    ) internal pure returns (bool) {
        if (recipients.length != tokenURIs.length) {
            revert NFTUtils__ArrayLengthMismatch();
        }

        for (uint256 i = 0; i < recipients.length; i++) {
            validateAddress(recipients[i]);
            validateTokenURI(tokenURIs[i]);
        }

        return true;
    }

    // ============ FORMATTING FUNCTIONS ============

    /**
     * @notice Convert uint256 to string
     * @param value The value to convert
     * @return The string representation
     */
    function toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) {
            return "0";
        }

        uint256 temp = value;
        uint256 digits;

        while (temp != 0) {
            digits++;
            temp /= 10;
        }

        bytes memory buffer = new bytes(digits);

        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }

        return string(buffer);
    }

    /**
     * @notice Generate a unique ID from multiple parameters
     * @param addr Address component
     * @param value1 First value component
     * @param value2 Second value component
     * @return The generated unique ID
     */
    function generateUniqueId(
        address addr,
        uint256 value1,
        uint256 value2
    ) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(addr, value1, value2));
    }
}
