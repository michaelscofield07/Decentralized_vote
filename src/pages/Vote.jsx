import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import Button from '../components/Button';
import Card from '../components/Card';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';

function Vote() {
  const { isConnected, account, isVerified } = useWeb3();
  const navigate = useNavigate();
  const communityCode = localStorage.getItem('votechain_community');
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [votedProposals, setVotedProposals] = useState(new Set());
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (isConnected && isVerified) {
      fetchProposals();
    }
  }, [isConnected, isVerified]);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Fetch proposals from smart contract
      // Examples proposals for demonstration:
      const mockProposals = [
        {
          id: 1,
          title: 'Upgrade Building Entrance Door',
          description: 'Replace the main entrance door with a modern, secure system',
          creator: '0x1234...5678',
          yesVotes: 15,
          noVotes: 3,
          totalVotes: 18,
          status: 'active',
          votedBy: account,
          yourVote: null,
        },
        {
          id: 2,
          title: 'Hostel Mess New Food Review',
          description: 'Review and improve the quality and variety of food served in the hostel mess',
          creator: '0x9999...0000',
          yesVotes: 42,
          noVotes: 8,
          totalVotes: 50,
          status: 'finalized',
          votedBy: account,
          yourVote: 'yes',
        },
      ];

      setProposals(mockProposals);
    } catch (err) {
      setError(err.message || 'Failed to fetch proposals');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (proposalId, choice) => {
    if (votedProposals.has(proposalId)) {
      setError('You have already voted on this proposal');
      return;
    }

    try {
      // TODO: Call smart contract vote() function
      // Example: await contract.vote(proposalId, choice === 'yes' ? 1 : 0)

      setVotedProposals((prev) => new Set([...prev, proposalId]));
      setMessage({
        type: 'success',
        title: 'Vote Recorded',
        text: `Your ${choice.toUpperCase()} vote has been recorded on the blockchain!`,
      });

      // Refresh proposals
      await fetchProposals();
    } catch (err) {
      setError(err.message || 'Failed to submit vote');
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
                You need to connect your MetaMask wallet to view and vote on proposals.
              </p>
              <Alert type="warning" message="Please click 'Connect Wallet' in the top right" />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Require community membership before viewing/voting
  if (!communityCode) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="p-8">
            <div className="text-center">
              <div className="text-5xl mb-4">🏘️</div>
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Join a Community</h2>
              <p className="text-slate-400 mb-6">You need to join or create a community to view and vote on proposals.</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => navigate('/')} className="px-4 py-2 bg-cyan-600 text-white rounded-md">Go to Home</button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (!isVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="p-8">
            <div className="text-center">
              <div className="text-5xl mb-4">⏳</div>
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Verification Required</h2>
              <p className="text-slate-400 mb-6">
                Your account needs to be verified before you can vote.
              </p>
              <Alert type="info" message="Please complete registration and wait for verification" />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-100 mb-2">Active Proposals</h1>
          <p className="text-slate-400">Review and vote on community proposals</p>
        </div>

        {message && (
          <Alert
            type={message.type}
            title={message.title}
            message={message.text}
            className="mb-6"
          />
        )}

        {error && (
          <Alert
            type="error"
            title="Error"
            message={error}
            className="mb-6"
            onClose={() => setError(null)}
          />
        )}

        {loading ? (
          <LoadingSpinner />
        ) : proposals.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="text-5xl mb-4">📭</div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2">No Active Proposals</h2>
            <p className="text-slate-400">
              Check back later for new community proposals to vote on
            </p>
          </Card>
        ) : (
          <div className="space-y-6">
            {proposals.map((proposal) => (
              <Card key={proposal.id} className="p-6 hover:border-cyan-500 transition-colors">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-100 mb-1">
                      {proposal.title}
                    </h3>
                    <p className="text-sm text-slate-400">
                      By {proposal.creator}
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        proposal.status === 'active'
                          ? 'bg-green-500 bg-opacity-20 text-green-400 border border-green-500'
                          : 'bg-slate-700 text-slate-300 border border-slate-600'
                      }`}
                    >
                      {proposal.status === 'active' ? '🔴 Active' : '✓ Finalized'}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-slate-300 mb-6">{proposal.description}</p>

                {/* Vote Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-400">{proposal.yesVotes}</div>
                    <p className="text-xs text-slate-400">YES Votes</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-400">{proposal.noVotes}</div>
                    <p className="text-xs text-slate-400">NO Votes</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-cyan-400">{proposal.totalVotes}</div>
                    <p className="text-xs text-slate-400">Total Votes</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-yellow-400">
                      {proposal.totalVotes > 0
                        ? Math.round((proposal.yesVotes / proposal.totalVotes) * 100)
                        : 0}
                      %
                    </div>
                    <p className="text-xs text-slate-400">In Favor</p>
                  </div>
                </div>

                {/* Vote Progress Bars */}
                <div className="space-y-2 mb-6">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-green-400 w-8">YES</span>
                    <div className="flex-1 bg-slate-700 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-green-500 h-full transition-all duration-300"
                        style={{
                          width: `${
                            proposal.totalVotes > 0
                              ? (proposal.yesVotes / proposal.totalVotes) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-red-400 w-8">NO</span>
                    <div className="flex-1 bg-slate-700 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-red-500 h-full transition-all duration-300"
                        style={{
                          width: `${
                            proposal.totalVotes > 0
                              ? (proposal.noVotes / proposal.totalVotes) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Voting Actions */}
                {proposal.status === 'active' ? (
                  <div className="flex gap-3">
                    <Button
                      variant={proposal.yourVote === 'yes' ? 'primary' : 'secondary'}
                      onClick={() => handleVote(proposal.id, 'yes')}
                      disabled={votedProposals.has(proposal.id) || proposal.yourVote}
                      className="flex-1"
                    >
                      👍 Vote YES
                    </Button>
                    <Button
                      variant={proposal.yourVote === 'no' ? 'danger' : 'secondary'}
                      onClick={() => handleVote(proposal.id, 'no')}
                      disabled={votedProposals.has(proposal.id) || proposal.yourVote}
                      className="flex-1"
                    >
                      👎 Vote NO
                    </Button>
                  </div>
                ) : (
                  <div className="bg-slate-700 bg-opacity-50 border border-slate-600 rounded-lg p-4 text-center">
                    <p className="text-slate-400 text-sm">Voting has ended for this proposal</p>
                  </div>
                )}

                {proposal.yourVote && (
                  <Alert
                    type="success"
                    message={`✓ You voted ${proposal.yourVote.toUpperCase()}`}
                    className="mt-4"
                  />
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Vote;
