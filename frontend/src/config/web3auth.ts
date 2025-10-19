import { Web3Auth } from "@web3auth/modal";
import { EthereumPrivateKeyProvider } from "@web3auth/ethereum-provider";
import { CHAIN_NAMESPACES, WEB3AUTH_NETWORK } from "@web3auth/base";
import { sepolia } from "wagmi/chains";

const clientId = process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID!;

// Configure Ethereum provider for Web3Auth
const chainConfig = {
  chainNamespace: CHAIN_NAMESPACES.EIP155,
  chainId: `0x${sepolia.id.toString(16)}`, // Ethereum Sepolia
  rpcTarget: process.env.NEXT_PUBLIC_ETHEREUM_SEPOLIA_RPC || sepolia.rpcUrls.default.http[0],
  displayName: "Ethereum Sepolia",
  blockExplorerUrl: sepolia.blockExplorers.default.url,
  ticker: sepolia.nativeCurrency.symbol,
  tickerName: sepolia.nativeCurrency.name,
  logo: "https://cryptologos.cc/logos/ethereum-eth-logo.png",
};

const privateKeyProvider = new EthereumPrivateKeyProvider({
  config: { chainConfig },
});

// Initialize Web3Auth
export const web3auth = new Web3Auth({
  clientId,
  web3AuthNetwork: WEB3AUTH_NETWORK.SAPPHIRE_DEVNET, // Use SAPPHIRE_MAINNET in production
  privateKeyProvider,
  uiConfig: {
    appName: "ChainWeave AI",
    appUrl: "https://chainweave.ai",
    theme: {
      primary: "#7C3AED", // Purple theme
      mode: "dark",
    },
    logoLight: "https://chainweave.ai/logo.png",
    logoDark: "https://chainweave.ai/logo.png",
    defaultLanguage: "en",
    mode: "dark",
    useLogoLoader: true,
  },
});

/**
 * Initialize Web3Auth instance
 * Call this before using Web3Auth
 */
export async function initWeb3Auth() {
  try {
    await web3auth.initModal();
    console.log("✅ Web3Auth initialized successfully");
    return true;
  } catch (error) {
    console.error("❌ Web3Auth initialization error:", error);
    return false;
  }
}

/**
 * Connect user via social login
 * @returns Web3Auth provider or null
 */
export async function connectWeb3Auth() {
  try {
    const web3authProvider = await web3auth.connect();

    if (!web3authProvider) {
      throw new Error("Web3Auth provider not available");
    }

    console.log("✅ Connected via Web3Auth");
    return web3authProvider;
  } catch (error) {
    console.error("❌ Web3Auth connection error:", error);
    return null;
  }
}

/**
 * Disconnect Web3Auth session
 */
export async function disconnectWeb3Auth() {
  try {
    await web3auth.logout();
    console.log("✅ Disconnected from Web3Auth");
    return true;
  } catch (error) {
    console.error("❌ Web3Auth logout error:", error);
    return false;
  }
}

/**
 * Get Web3Auth user info
 */
export async function getWeb3AuthUserInfo() {
  try {
    const user = await web3auth.getUserInfo();
    return user;
  } catch (error) {
    console.error("❌ Error getting user info:", error);
    return null;
  }
}
