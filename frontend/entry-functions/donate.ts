import { InputTransactionData } from "@aptos-labs/wallet-adapter-react";

export type DonateArguments = {
  requestId: string; // Request ID as string
  amount: string; // Amount to donate in string format
};

export const donate = (args: DonateArguments): InputTransactionData => {
  const { requestId, amount } = args;
  return {
    data: {
      function: `${process.env.VITE_MODULE_ADDRESS || "0x123"}::fund_smart::donate`,
      typeArguments: [],
      functionArguments: [requestId, amount],
    },
  };
};