import { useWeb3 } from '../context/Web3Context';
import { Link, useLocation } from 'react-router-dom';
import Button from './Button';
import { useState } from 'react';

function Navbar() {
  const { isConnected, /*account,*/ username, connectWallet, disconnectWallet, loading, error } = useWeb3();
  const [showError, setShowError] = useState(false);
  const location = useLocation();

  const truncateAddress = (addr) => `${addr?.slice(0, 6)}...${addr?.slice(-4)}`;

  const navLinks = [
    { path: '/', label: '🏠 Home' },
    { path: '/register', label: '📝 Register' },
    { path: '/create', label: '✨ Create' },
    { path: '/vote', label: '🗳️ Vote' },
    { path: '/results', label: '📊 Results' },
  ];

  // Only show create/vote links when a community has been joined/created
  const communityJoined = !!localStorage.getItem('votechain_community');

  const isActive = (path) => location.pathname === path;

  const handleConnect = async () => {
    try {
      setShowError(false);
      await connectWallet();
    } catch (err) {
      setShowError(true);
      console.error('Connection failed:', err);
    }
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50 backdrop-blur-md bg-opacity-90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent hover:opacity-80 transition-opacity">
            🗳️ <span>VoteChain</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks
              .filter((link) => {
                // hide create and vote unless community joined
                if ((link.path === '/create' || link.path === '/vote') && !communityJoined) return false;
                return true;
              })
              .map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive(link.path)
                      ? 'bg-cyan-500 bg-opacity-20 text-cyan-300 border border-cyan-500'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
          </div>

          {/* Wallet Button */}
          <div className="flex items-center gap-3 relative">
            {isConnected ? (
              <>
                {username && <span className="text-sm text-slate-300">👤 {username}</span>}
                <Button onClick={disconnectWallet} variant="danger" size="sm">
                  Disconnect
                </Button>
              </>
            ) : (
              <>
                <Button 
                  onClick={handleConnect} 
                  size="sm"
                  disabled={loading}
                >
                  {loading ? 'Connecting...' : 'Connect Wallet'}
                </Button>

                {/* Error Tooltip */}
                {showError && error && (
                  <div className="absolute top-full right-0 mt-2 w-64 bg-red-900 border border-red-500 rounded-lg p-3 text-red-200 text-sm z-50 shadow-lg">
                    <p className="font-semibold mb-1">❌ Connection Error:</p>
                    <p>{error}</p>
                    {error.includes('not installed') && (
                      <>
                        <p className="mt-2 font-semibold">💡 Solution:</p>
                        <p>Install MetaMask: <a href="https://metamask.io" target="_blank" rel="noopener noreferrer" className="underline hover:text-red-100">metamask.io</a></p>
                      </>
                    )}
                    <button
                      onClick={() => setShowError(false)}
                      className="mt-2 w-full px-2 py-1 bg-red-800 hover:bg-red-700 rounded text-xs font-medium"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
