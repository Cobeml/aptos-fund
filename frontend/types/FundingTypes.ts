export enum FundingStatus {
  ACTIVE = 1,
  FUNDED = 2,
  COMPLETED = 3,
  CANCELLED = 4,
}

export const FundingStatusLabels = {
  [FundingStatus.ACTIVE]: "Active",
  [FundingStatus.FUNDED]: "Funded",
  [FundingStatus.COMPLETED]: "Completed",
  [FundingStatus.CANCELLED]: "Cancelled",
};

export const FundingStatusColors = {
  [FundingStatus.ACTIVE]: "bg-blue-100 text-blue-800",
  [FundingStatus.FUNDED]: "bg-green-100 text-green-800",
  [FundingStatus.COMPLETED]: "bg-purple-100 text-purple-800",
  [FundingStatus.CANCELLED]: "bg-red-100 text-red-800",
};

export interface Asset {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
}

// Supported assets on Aptos Testnet
export const SUPPORTED_ASSETS: Asset[] = [
  {
    address: "0x000000000000000000000000000000000000000000000000000000000000000a",
    symbol: "APT",
    name: "Aptos Token",
    decimals: 8,
  },
  {
    address: "0x69091fbab5f7d635ee7ac5098cf0c1efbe31d68fec0f2cd565e8d168daf52832",
    symbol: "USDC",
    name: "USD Coin (Testnet)",
    decimals: 6,
  },
];

export const DEFAULT_ASSET = SUPPORTED_ASSETS[0]; // APT