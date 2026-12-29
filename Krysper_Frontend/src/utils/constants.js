import abi from "./Transactions.json";

export const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS || "";
export const contractABI = abi.abi;

export const CHAIN_ID = "0xaa36a7"; // Sepolia
export const EXPLORER_URL = "https://sepolia.etherscan.io";

export const MAX_MESSAGE_BYTES = 280;
export const MAX_KEYWORD_BYTES = 50;
