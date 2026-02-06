import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

function Logs() {
  const { isConnected, account } = useWeb3();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    if (isConnected) {
      fetchLogs();
    }
  }, [isConnected, filterType]);

  const fetchLogs = async () => {
    try {
      setLoading(true);

      // TODO: Fetch transaction logs and events from smart contract
      const mockLogs = [
        {
          id: 1,
          type: 'vote',
          timestamp: '2024-02-05 14:30:45',
          action: 'Voted YES on Proposal: Hostel Mess New Food Review',
          transactionHash: '0x1234567890abcdef',
          status: 'confirmed',
          blockNumber: 12345678,
        },
        {
          id: 2,
          type: 'proposal',
          timestamp: '2024-02-03 10:15:22',
          action: 'Created Proposal: Building Maintenance',
          transactionHash: '0xabcdef1234567890',
          status: 'confirmed',
          blockNumber: 12345600,
        },
        {
          id: 3,
          type: 'registration',
          timestamp: '2024-02-01 09:00:00',
          action: 'Registered as Resident - Flat A-101',
          transactionHash: '0x9876543210fedcba',
          status: 'confirmed',
          blockNumber: 12345500,
        },
        {
          id: 4,
          type: 'verification',
          timestamp: '2024-02-02 16:45:30',
          action: 'Account Verified by Committee',
          transactionHash: '0xfedcba9876543210',
          status: 'confirmed',
          blockNumber: 12345550,
        },
        {
          id: 5,
          type: 'vote',
          timestamp: '2024-01-31 11:20:10',
          action: 'Voted NO on Proposal: CCTV Installation',
          transactionHash: '0x5555666677778888',
          status: 'confirmed',
          blockNumber: 12345400,
        },
      ];

      const filtered =
        filterType === 'all'
          ? mockLogs
          : mockLogs.filter((log) => log.type === filterType);

      setLogs(filtered);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type) => {
    const icons = {
      vote: '🗳️',
      proposal: '📢',
      registration: '📝',
      verification: '✅',
    };
    return icons[type] || '📌';
  };

  const getTypeColor = (type) => {
    const colors = {
      vote: 'text-blue-400',
      proposal: 'text-purple-400',
      registration: 'text-yellow-400',
      verification: 'text-green-400',
    };
    return colors[type] || 'text-slate-400';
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
                Connect your wallet to view your activity logs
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
          <h1 className="text-3xl font-bold text-slate-100 mb-2">Activity Logs</h1>
          <p className="text-slate-400">Your blockchain transaction history and activities</p>
        </div>

        {/* Account Info */}
        <Card className="p-6 bg-cyan-500 bg-opacity-10 border-cyan-500 mb-8">
          <p className="text-sm text-slate-400 mb-2">Connected Account</p>
          <p className="text-lg font-mono text-cyan-400 break-all">{account}</p>
        </Card>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { id: 'all', label: '📊 All Activities' },
            { id: 'vote', label: '🗳️ Votes' },
            { id: 'proposal', label: '📢 Proposals' },
            { id: 'registration', label: '📝 Registration' },
            { id: 'verification', label: '✅ Verification' },
          ].map((filter) => (
            <Button
              key={filter.id}
              variant={filterType === filter.id ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFilterType(filter.id)}
            >
              {filter.label}
            </Button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : logs.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="text-5xl mb-4">📭</div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2">No Activities Yet</h2>
            <p className="text-slate-400">Your activities will appear here</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {logs.map((log, index) => (
              <Card key={log.id} className="p-6 border-l-4" style={{
                borderLeftColor: log.type === 'vote' ? '#06b6d4' : log.type === 'proposal' ? '#a855f7' : log.type === 'registration' ? '#eab308' : '#22c55e',
              }}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`text-2xl ${getTypeColor(log.type)}`}>
                      {getTypeIcon(log.type)}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-100 mb-2">
                        {log.action}
                      </h3>
                      <div className="flex flex-col sm:flex-row gap-4 text-sm text-slate-400">
                        <span>⏰ {log.timestamp}</span>
                        <span>📦 Block #{log.blockNumber}</span>
                        <span className={`font-semibold ${log.status === 'confirmed' ? 'text-green-400' : 'text-yellow-400'}`}>
                          {log.status === 'confirmed' ? '✓ Confirmed' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <a
                      href={`https://etherscan.io/tx/${log.transactionHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-100 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                    >
                      View TX
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </div>

                {/* Transaction Hash */}
                <div className="mt-4 pt-4 border-t border-slate-700">
                  <p className="text-xs text-slate-500 mb-1">Transaction Hash</p>
                  <p className="text-xs font-mono text-slate-400 break-all">{log.transactionHash}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Logs;
