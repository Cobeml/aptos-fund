import { Aptos, AptosConfig, Network } from "@aptos-labs/ts-sdk";

const aptos = new Aptos(
  new AptosConfig({
    network: Network.TESTNET,
    clientConfig: { API_KEY: import.meta.env.VITE_APTOS_API_KEY },
  })
);

export type FundingRequestSummary = {
  id: string;
  creator: string;
  title: string;
  description: string;
  fundingGoal: string;
  currentAmount: string;
  deadline: string;
  status: number;
  approvedWallets: string[];
  assetMetadata: string;
};

export const getAllFundingRequests = async (): Promise<FundingRequestSummary[]> => {
  try {
    const result = await aptos.view({
      payload: {
        function: `${import.meta.env.VITE_MODULE_ADDRESS || "0x123"}::fund_smart::get_all_funding_requests`,
        typeArguments: [],
        functionArguments: [],
      },
    });

    // The result is an array of funding requests
    return result as FundingRequestSummary[];
  } catch (error) {
    console.error("Error fetching all funding requests:", error);
    throw error;
  }
};