import React, { useState, useEffect } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { donate } from "../entry-functions/donate";
import { getFundingRequest, FundingRequest } from "../view-functions/getFundingRequest";
import { useToast } from "../ui/use-toast";

interface DonateModalProps {
  isOpen: boolean;
  requestId: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

const DonateModal: React.FC<DonateModalProps> = ({
  isOpen,
  requestId,
  onClose,
  onSuccess,
}) => {
  const { account, signAndSubmitTransaction } = useWallet();
  const { toast } = useToast();

  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fundingRequest, setFundingRequest] = useState<FundingRequest | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && requestId) {
      fetchFundingRequest();
    }
  }, [isOpen, requestId]);

  const fetchFundingRequest = async () => {
    if (!requestId) return;
    
    setLoading(true);
    try {
      const request = await getFundingRequest(requestId);
      setFundingRequest(request);
    } catch (error) {
      console.error("Error fetching funding request:", error);
      toast({
        title: "Error",
        description: "Failed to load funding request details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!account) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to donate.",
        variant: "destructive",
      });
      return;
    }

    if (!requestId || !amount) return;

    setIsSubmitting(true);

    try {
      // Convert amount to smallest unit (8 decimals for APT)
      const donationAmount = (parseFloat(amount) * 100000000).toString();

      const transaction = donate({
        requestId,
        amount: donationAmount,
      });

      const response = await signAndSubmitTransaction(transaction);
      
      toast({
        title: "Donation Successful!",
        description: `You have donated ${amount} APT to this project.`,
      });

      setAmount("");
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error making donation:", error);
      toast({
        title: "Donation Failed",
        description: "Failed to process your donation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatAmount = (amount: string) => {
    const num = parseInt(amount) / 100000000;
    return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
  };

  const remainingAmount = fundingRequest 
    ? parseInt(fundingRequest.fundingGoal) - parseInt(fundingRequest.currentAmount)
    : 0;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Make a Donation</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-500 mt-2">Loading project details...</p>
            </div>
          ) : fundingRequest ? (
            <div>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h3 className="font-semibold text-gray-900 mb-2">{fundingRequest.title}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Current Amount</p>
                    <p className="font-medium">{formatAmount(fundingRequest.currentAmount)} APT</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Goal</p>
                    <p className="font-medium">{formatAmount(fundingRequest.fundingGoal)} APT</p>
                  </div>
                </div>
                {remainingAmount > 0 && (
                  <div className="mt-2">
                    <p className="text-gray-500 text-sm">Remaining Needed</p>
                    <p className="font-medium text-blue-600">{formatAmount(remainingAmount.toString())} APT</p>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Donation Amount (APT) *
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter amount"
                  />
                  <div className="flex gap-2 mt-2">
                    {[1, 5, 10, 25].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmount(preset.toString())}
                        className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                      >
                        {preset} APT
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !amount}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? "Processing..." : "Donate"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Failed to load project details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DonateModal;