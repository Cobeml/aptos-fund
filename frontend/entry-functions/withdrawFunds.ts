import { InputTransactionData } from "@aptos-labs/wallet-adapter-react";

export type WithdrawFundsArguments = {
  requestId: string; // Request ID as string
  recipient: string; // Recipient wallet address
  amount: string; // Amount to withdraw in string format
};

export const withdrawFunds = (args: WithdrawFundsArguments): InputTransactionData => {
  const { requestId, recipient, amount } = args;
  return {
    data: {
      function: `${process.env.VITE_MODULE_ADDRESS || "0x123"}::fund_smart::withdraw_funds`,
      typeArguments: [],
      functionArguments: [requestId, recipient, amount],
    },
  };
};