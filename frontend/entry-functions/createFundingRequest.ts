import { InputTransactionData } from "@aptos-labs/wallet-adapter-react";

export type CreateFundingRequestArguments = {
  title: string;
  description: string;
  fundingGoal: string; // Amount in string format (to handle large numbers)
  deadline: string; // Unix timestamp in string format
  approvedWallets: string[]; // Array of wallet addresses
  assetMetadata: string; // Asset metadata object address (APT, USDC, etc.)
};

export const createFundingRequest = (args: CreateFundingRequestArguments): InputTransactionData => {
  const { title, description, fundingGoal, deadline, approvedWallets, assetMetadata } = args;
  return {
    data: {
      function: `${process.env.VITE_MODULE_ADDRESS || "0x123"}::fund_smart::create_funding_request`,
      typeArguments: [],
      functionArguments: [
        title,
        description,
        fundingGoal,
        deadline,
        approvedWallets,
        assetMetadata,
      ],
    },
  };
};