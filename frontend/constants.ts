// The Aptos network the dapp is using
export const NETWORK = import.meta.env.VITE_APP_NETWORK ?? "testnet";
// The address of the published module (fundsmart)
export const MODULE_ADDRESS = import.meta.env.VITE_MODULE_ADDRESS ?? "0x123";
// The API key for the Aptos API
export const APTOS_API_KEY = import.meta.env.VITE_APTOS_API_KEY;

// FundSmart specific constants
export const CONTRACT_NAME = "fundsmart";
export const FUNDING_MODULE = "fund_smart";
export const FA_UTILS_MODULE = "fa_utils";
