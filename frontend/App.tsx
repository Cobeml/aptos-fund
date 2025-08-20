import React, { useState, useEffect } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
// Internal Components
import { Header } from "@/components/Header";
import FundingRequestCard from "@/components/FundingRequestCard";
import CreateRequestModal from "@/components/CreateRequestModal";
import DonateModal from "@/components/DonateModal";
// Services
import { getAllFundingRequests, FundingRequestSummary } from "@/view-functions/getAllFundingRequests";
import { getPlatformStats, PlatformStats } from "@/view-functions/getPlatformStats";

function App() {
  const { connected } = useWallet();
  
  const [fundingRequests, setFundingRequests] = useState<FundingRequestSummary[]>([]);
  const [platformStats, setPlatformStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDonateModal, setShowDonateModal] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [requests, stats] = await Promise.all([
        getAllFundingRequests(),
        getPlatformStats(),
      ]);
      setFundingRequests(requests);
      setPlatformStats(stats);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleViewDetails = (requestId: string) => {
    // For now, just scroll to the card or show more details
    console.log("View details for request:", requestId);
  };

  const handleDonate = (requestId: string) => {
    setSelectedRequestId(requestId);
    setShowDonateModal(true);
  };

  const handleDonationSuccess = () => {
    fetchData(); // Refresh data after successful donation
  };

  const handleRequestCreated = () => {
    fetchData(); // Refresh data after creating request
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              FundSmart - Transparent Decentralized Funding
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Create funding requests for your projects with smart contract-enforced spending limitations.
              Donors can track how their contributions are being used with complete transparency.
            </p>
            
            {/* Platform Stats */}
            {platformStats && (
              <div className="bg-white rounded-lg shadow-md p-6 max-w-md mx-auto mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Statistics</h3>
                <div className="grid grid-cols-1 gap-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{platformStats.totalRequests}</p>
                    <p className="text-gray-600">Total Projects</p>
                  </div>
                </div>
              </div>
            )}

            {connected && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Create Funding Request
              </button>
            )}
          </div>

          {/* Main Content */}
          {!connected ? (
            <div className="text-center py-16">
              <div className="bg-white rounded-lg shadow-md p-8 max-w-md mx-auto">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Connect Your Wallet</h2>
                <p className="text-gray-600 mb-6">
                  To create funding requests, donate to projects, or manage your contributions,
                  please connect your Aptos wallet.
                </p>
                <div className="text-sm text-gray-500">
                  Click "Connect Wallet" in the header to get started.
                </div>
              </div>
            </div>
          ) : loading ? (
            <div className="text-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-500 mt-4">Loading funding requests...</p>
            </div>
          ) : (
            <div>
              {/* Funding Requests */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Active Funding Requests</h2>
                
                {fundingRequests.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="bg-white rounded-lg shadow-md p-8">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">No Projects Yet</h3>
                      <p className="text-gray-600 mb-6">
                        Be the first to create a funding request on FundSmart!
                      </p>
                      <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Create First Project
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {fundingRequests.map((request) => (
                      <FundingRequestCard
                        key={request.id}
                        request={request}
                        onViewDetails={handleViewDetails}
                        onDonate={handleDonate}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateRequestModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleRequestCreated}
      />

      <DonateModal
        isOpen={showDonateModal}
        requestId={selectedRequestId}
        onClose={() => setShowDonateModal(false)}
        onSuccess={handleDonationSuccess}
      />
    </>
  );
}

export default App;