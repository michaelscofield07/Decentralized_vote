import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';

function Results() {
  const { isConnected, account } = useWeb3();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('all');

  useEffect(() => {
    if (isConnected) {
      fetchResults();
    }
  }, [isConnected, selectedTab]);

  const fetchResults = async () => {
    try {
      setLoading(true);

      // TODO: Fetch finalized proposals and results from smart contract
      const mockResults = [
        {
          id: 1,
          title: 'Hostel Mess New Food Review',
          description: 'Redesign the community garden with new landscaping',
          yesVotes: 42,
          noVotes: 8,
          totalVotes: 50,
          approved: true,
          finalizationDate: '2024-02-01',
          executionStatus: 'completed',
          votingPeriod: '2024-01-15 to 2024-01-31',
          impactSummary: 'Improved community outdoor space and resident satisfaction',
        },
        {
          id: 2,
          title: 'Upgrade Building Entrance Door',
          description: 'Replace the main entrance door with a modern, secure system',
          yesVotes: 35,
          noVotes: 15,
          totalVotes: 50,
          approved: true,
          finalizationDate: '2024-01-15',
          executionStatus: 'in-progress',
          votingPeriod: '2024-01-01 to 2024-01-15',
          impactSummary: 'Enhanced building security and modern appearance',
        },
        {
          id: 3,
          title: 'New CCTV Camera Installation',
          description: 'Install CCTVs in common areas for enhanced safety',
          yesVotes: 25,
          noVotes: 25,
          totalVotes: 50,
          approved: false,
          finalizationDate: '2024-01-10',
          votingPeriod: '2023-12-25 to 2024-01-10',
          impactSummary: 'Vote resulted in a tie. Further discussion needed.',
        },
      ];

      const filtered = selectedTab === 'approved'
        ? mockResults.filter((r) => r.approved)
        : selectedTab === 'rejected'
        ? mockResults.filter((r) => !r.approved)
        : mockResults;

      setResults(filtered);
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="p-8">
            <div className="text-center">
              <div className="text-5xl mb-4">🔐</div>
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Connect Your Wallet</h2>
              <p className="text-slate-400 mb-6">
                Connect your wallet to view proposal results
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-100 mb-2">Proposal Results</h1>
          <p className="text-slate-400">View results of finalized community proposals</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-slate-700">
          {[
            { id: 'all', label: '📊 All Results' },
            { id: 'approved', label: '✅ Approved' },
            { id: 'rejected', label: '❌ Rejected' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                selectedTab === tab.id
                  ? 'border-cyan-500 text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : results.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="text-5xl mb-4">📭</div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2">No Results Yet</h2>
            <p className="text-slate-400">No proposals have been finalized yet</p>
          </Card>
        ) : (
          <div className="space-y-6">
            {results.map((result) => (
              <Card key={result.id} className="p-6 overflow-hidden">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-100 mb-2">{result.title}</h3>
                    <p className="text-slate-400 text-sm mb-2">{result.description}</p>
                    <div className="flex flex-wrap gap-3 text-sm">
                      <span className="text-slate-500">
                        📅 Voting: {result.votingPeriod}
                      </span>
                      <span className="text-slate-500">
                        ✓ Finalized: {result.finalizationDate}
                      </span>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <span
                      className={`px-4 py-2 rounded-lg font-semibold text-sm block text-center ${
                        result.approved
                          ? 'bg-green-500 bg-opacity-20 text-green-400 border border-green-500'
                          : 'bg-red-500 bg-opacity-20 text-red-400 border border-red-500'
                      }`}
                    >
                      {result.approved ? '✅ APPROVED' : '❌ REJECTED'}
                    </span>
                  </div>
                </div>

                {/* Main Results Display */}
                <div className="bg-slate-900 bg-opacity-50 rounded-lg p-6 mb-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-400">{result.yesVotes}</div>
                      <p className="text-sm text-slate-400 mt-1">Yes Votes</p>
                      <p className="text-xs text-slate-500">
                        {result.totalVotes > 0
                          ? Math.round((result.yesVotes / result.totalVotes) * 100)
                          : 0}
                        %
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-red-400">{result.noVotes}</div>
                      <p className="text-sm text-slate-400 mt-1">No Votes</p>
                      <p className="text-xs text-slate-500">
                        {result.totalVotes > 0
                          ? Math.round((result.noVotes / result.totalVotes) * 100)
                          : 0}
                        %
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-cyan-400">{result.totalVotes}</div>
                      <p className="text-sm text-slate-400 mt-1">Total Votes</p>
                      <p className="text-xs text-slate-500">Participation</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-yellow-400">
                        {result.approved ? '✓' : '✗'}
                      </div>
                      <p className="text-sm text-slate-400 mt-1">Status</p>
                      <p className="text-xs text-slate-500">
                        {result.executionStatus || 'Finalized'}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bars */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-green-400">Yes Votes</span>
                        <span className="text-xs text-slate-400">
                          {result.totalVotes > 0
                            ? Math.round((result.yesVotes / result.totalVotes) * 100)
                            : 0}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-green-500 h-full transition-all duration-300"
                          style={{
                            width: `${
                              result.totalVotes > 0
                                ? (result.yesVotes / result.totalVotes) * 100
                                : 0
                            }%`,
                          }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-red-400">No Votes</span>
                        <span className="text-xs text-slate-400">
                          {result.totalVotes > 0
                            ? Math.round((result.noVotes / result.totalVotes) * 100)
                            : 0}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-red-500 h-full transition-all duration-300"
                          style={{
                            width: `${
                              result.totalVotes > 0
                                ? (result.noVotes / result.totalVotes) * 100
                                : 0
                            }%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Impact Summary */}
                <Card className="p-4 bg-slate-700 bg-opacity-30 border-slate-600">
                  <h4 className="font-semibold text-slate-200 mb-2">Impact Summary</h4>
                  <p className="text-slate-400 text-sm">{result.impactSummary}</p>
                </Card>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Results;
