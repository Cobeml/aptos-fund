import { Aptos, AptosConfig, Network } from "@aptos-labs/ts-sdk";

const aptos = new Aptos(
  new AptosConfig({
    network: Network.TESTNET,
    clientConfig: { API_KEY: import.meta.env.VITE_APTOS_API_KEY },
  })
);

export type FundingRequest = {
  id: string;
  creator: string;
  title: string;
  description: string;
  fundingGoal: string;
  currentAmount: string;
  deadline: string;
  status: number;
  approvedWallets: string[];
  availableBalance: string;
};

export const getFundingRequest = async (requestId: string): Promise<FundingRequest> => {
  try {
    const result = await aptos.view({
      payload: {
        function: `${import.meta.env.VITE_MODULE_ADDRESS || "0x123"}::fund_smart::get_funding_request`,
        typeArguments: [],
        functionArguments: [requestId],
      },
    });

    // The result array contains the tuple elements from the Move function
    const [
      id,
      creator,
      title,
      description,
      fundingGoal,
      currentAmount,
      deadline,
      status,
      approvedWallets,
      availableBalance,
    ] = result as [string, string, string, string, string, string, string, number, string[], string];

    return {
      id,
      creator,
      title,
      description,
      fundingGoal,
      currentAmount,
      deadline,
      status,
      approvedWallets,
      availableBalance,
    };
  } catch (error) {
    console.error("Error fetching funding request:", error);
    throw error;
  }
};