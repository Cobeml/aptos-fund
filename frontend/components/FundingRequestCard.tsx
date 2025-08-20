import React from "react";
import { FundingRequestSummary } from "../view-functions/getAllFundingRequests";
import { FundingStatus, FundingStatusLabels, FundingStatusColors } from "../types/FundingTypes";

interface FundingRequestCardProps {
  request: FundingRequestSummary;
  onViewDetails: (id: string) => void;
  onDonate: (id: string) => void;
}

const FundingRequestCard: React.FC<FundingRequestCardProps> = ({
  request,
  onViewDetails,
  onDonate,
}) => {
  const progress = Math.min(
    (parseInt(request.currentAmount) / parseInt(request.fundingGoal)) * 100,
    100
  );

  const isActive = request.status === FundingStatus.ACTIVE;
  const deadline = new Date(parseInt(request.deadline) * 1000);
  const isExpired = deadline < new Date();

  const formatAmount = (amount: string) => {
    const num = parseInt(amount) / 100000000; // Convert from smallest unit (8 decimals for APT)
    return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-bold text-gray-900 truncate">{request.title}</h3>
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            FundingStatusColors[request.status as FundingStatus]
          }`}
        >
          {FundingStatusLabels[request.status as FundingStatus]}
        </span>
      </div>

      <p className="text-gray-600 mb-4 line-clamp-3">{request.description}</p>

      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Progress</span>
          <span>{progress.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${Math.min(progress, 100)}%` }}
          ></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
        <div>
          <p className="text-gray-500">Raised</p>
          <p className="font-semibold">{formatAmount(request.currentAmount)} APT</p>
        </div>
        <div>
          <p className="text-gray-500">Goal</p>
          <p className="font-semibold">{formatAmount(request.fundingGoal)} APT</p>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-gray-500 text-sm">Deadline</p>
        <p className={`text-sm font-medium ${isExpired ? "text-red-600" : "text-gray-900"}`}>
          {deadline.toLocaleDateString()} {deadline.toLocaleTimeString()}
          {isExpired && " (Expired)"}
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onViewDetails(request.id)}
          className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
        >
          View Details
        </button>
        {isActive && !isExpired && (
          <button
            onClick={() => onDonate(request.id)}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            Donate
          </button>
        )}
      </div>
    </div>
  );
};

export default FundingRequestCard;