import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { useEffect, useState } from 'react';

function Home() {
  const navigate = useNavigate();
  const { isConnected, isVerified } = useWeb3();
  const [communityCode, setCommunityCode] = useState('');
  const [joined, setJoined] = useState(false);
  const [proposals, setProposals] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('votechain_community');
    if (saved) {
      setJoined(true);
      setCommunityCode(saved);
      // load proposals (mock)
      setProposals([
        { id: 1, title: 'Upgrade Building Entrance Door' },
        { id: 2, title: 'Hostel Mess New Food Review' },
      ]);
    }
  }, []);

  const handleJoin = () => {
    if (!communityCode.trim()) return;
    localStorage.setItem('votechain_community', communityCode.trim());
    setJoined(true);
    // fetch proposals for community - demo mock
    setProposals([
      { id: 1, title: 'Upgrade Building Entrance Door' },
      { id: 2, title: 'Hostel Mess New Food Review' },
    ]);
  };

  const handleCreateCommunity = () => {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    localStorage.setItem('votechain_community', code);
    setCommunityCode(code);
    setJoined(true);
    setProposals([]);
  };

  // If user is not registered/verified, prompt to register first
  if (!isVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
        <div className="w-full max-w-2xl">
          <div className="bg-slate-900/60 border border-slate-700 rounded-xl p-10 text-center mx-auto max-w-lg">
            <h1 className="text-3xl font-bold text-slate-100 mb-4">Welcome to VoteChain</h1>
            <p className="text-lg text-slate-300 mb-6">Register to participate in community voting.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate('/register')} className="px-4 py-2 bg-cyan-600 text-white rounded-md">Register Now</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-4xl">
        {!joined ? (
          <div className="bg-slate-900/60 border border-slate-700 rounded-xl p-10 text-center mx-auto max-w-xl">
            <h1 className="text-4xl font-bold text-slate-100 mb-4">VoteChain</h1>
            <p className="text-lg text-slate-300 mb-6">Decentralized Community Voting Platform</p>

            <div className="space-y-4 max-w-md mx-auto">
              <input
                value={communityCode}
                onChange={(e) => setCommunityCode(e.target.value)}
                placeholder="Enter Community Code"
                className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-slate-100 mb-2"
              />

              <div className="flex gap-3 justify-center">
                <button onClick={handleJoin} className="px-4 py-2 bg-cyan-600 text-white rounded-md">Join Community</button>
                <button onClick={handleCreateCommunity} className="px-4 py-2 bg-emerald-600 text-white rounded-md">Create Community</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-3xl font-bold text-slate-100">Community: {communityCode}</h2>
                <p className="text-sm text-slate-400">Proposals in this community</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => navigate('/create')} className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-md">Create Proposal</button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {proposals && proposals.length > 0 ? (
                proposals.map((p) => (
                  <div key={p.id} onClick={() => navigate('/vote')} className="cursor-pointer p-6 bg-slate-900/50 border border-slate-700 rounded-lg hover:shadow-lg hover:border-cyan-500 transition">
                    <h3 className="text-xl font-semibold text-slate-100">{p.title}</h3>
                    <p className="text-sm text-slate-400 mt-2">Click to view and vote</p>
                  </div>
                ))
              ) : (
                <div className="p-6 bg-slate-900/50 border border-slate-700 rounded-lg text-center text-slate-400">No proposals yet. Create the first proposal.</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
