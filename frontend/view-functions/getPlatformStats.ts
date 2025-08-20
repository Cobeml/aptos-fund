import { Aptos, AptosConfig, Network } from "@aptos-labs/ts-sdk";

const aptos = new Aptos(
  new AptosConfig({
    network: Network.TESTNET,
    clientConfig: { API_KEY: import.meta.env.VITE_APTOS_API_KEY },
  })
);

export type PlatformStats = {
  admin: string;
  totalRequests: string;
  nextRequestId: string;
};

export const getPlatformStats = async (): Promise<PlatformStats> => {
  try {
    const result = await aptos.view({
      payload: {
        function: `${import.meta.env.VITE_MODULE_ADDRESS || "0x123"}::fund_smart::get_platform_stats`,
        typeArguments: [],
        functionArguments: [],
      },
    });

    const [admin, totalRequests, nextRequestId] = result as [string, string, string];

    return {
      admin,
      totalRequests,
      nextRequestId,
    };
  } catch (error) {
    console.error("Error fetching platform stats:", error);
    throw error;
  }
};