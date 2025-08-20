import React, { useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { createFundingRequest } from "../entry-functions/createFundingRequest";
import { SUPPORTED_ASSETS, DEFAULT_ASSET } from "../types/FundingTypes";
import { useToast } from "../ui/use-toast";

interface CreateRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateRequestModal: React.FC<CreateRequestModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { account, signAndSubmitTransaction } = useWallet();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    fundingGoal: "",
    deadline: "",
    approvedWallets: "",
    selectedAsset: DEFAULT_ASSET.address,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!account) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to create a funding request.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Convert form data to appropriate formats
      const deadlineTimestamp = Math.floor(new Date(formData.deadline).getTime() / 1000).toString();
      const fundingGoalAmount = (parseFloat(formData.fundingGoal) * 100000000).toString(); // Convert to smallest unit
      const walletAddresses = formData.approvedWallets
        .split(",")
        .map(addr => addr.trim())
        .filter(addr => addr.length > 0);

      // Include creator's address in approved wallets
      if (!walletAddresses.includes(account.address)) {
        walletAddresses.push(account.address);
      }

      const transaction = createFundingRequest({
        title: formData.title,
        description: formData.description,
        fundingGoal: fundingGoalAmount,
        deadline: deadlineTimestamp,
        approvedWallets: walletAddresses,
        assetMetadata: formData.selectedAsset,
      });

      const response = await signAndSubmitTransaction(transaction);
      
      toast({
        title: "Success!",
        description: "Funding request created successfully.",
      });

      // Reset form
      setFormData({
        title: "",
        description: "",
        fundingGoal: "",
        deadline: "",
        approvedWallets: "",
        selectedAsset: DEFAULT_ASSET.address,
      });

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error creating funding request:", error);
      toast({
        title: "Error",
        description: "Failed to create funding request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Create Funding Request</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter project title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                required
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe your project and funding needs"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Funding Goal *
              </label>
              <div className="flex">
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0.01"
                  value={formData.fundingGoal}
                  onChange={(e) => setFormData({ ...formData, fundingGoal: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Amount"
                />
                <select
                  value={formData.selectedAsset}
                  onChange={(e) => setFormData({ ...formData, selectedAsset: e.target.value })}
                  className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {SUPPORTED_ASSETS.map((asset) => (
                    <option key={asset.address} value={asset.address}>
                      {asset.symbol}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deadline *
              </label>
              <input
                type="datetime-local"
                required
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Approved Wallets (comma-separated)
              </label>
              <input
                type="text"
                value={formData.approvedWallets}
                onChange={(e) => setFormData({ ...formData, approvedWallets: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0x123..., 0x456... (your wallet is automatically included)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Only these wallets can withdraw funds from the project
              </p>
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
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Creating..." : "Create Request"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateRequestModal;