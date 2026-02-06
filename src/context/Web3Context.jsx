import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserProvider } from 'ethers';

const Web3Context = createContext();

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isVerified, setIsVerified] = useState(() => !!localStorage.getItem('votechain_registered'));
  const [username, setUsername] = useState(() => localStorage.getItem('votechain_username') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Check if wallet is connected on component mount
  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts',
        });
        
        if (accounts.length > 0) {
          await connectWallet();
        }
      }
    } catch (err) {
      console.error('Error checking connection:', err);
    }
  };

  const connectWallet = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!window.ethereum) {
        throw new Error('MetaMask is not installed');
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      // Create provider and signer
      const browserProvider = new BrowserProvider(window.ethereum);
      const signerInstance = await browserProvider.getSigner();
      const chainIdHex = await window.ethereum.request({
        method: 'eth_chainId',
      });

      setAccount(accounts[0]);
      setProvider(browserProvider);
      setSigner(signerInstance);
      setChainId(parseInt(chainIdHex, 16));
      setIsConnected(true);

      return accounts[0];
    } catch (err) {
      setError(err.message);
      console.error('Connection error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const disconnectWallet = async () => {
    setAccount(null);
    setIsConnected(false);
    setProvider(null);
    setSigner(null);
    setChainId(null);

    setError(null);
  };

  const switchNetwork = async (chainIdToSwitch) => {
    try {
      setError(null);
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainIdToSwitch.toString(16)}` }],
      });
      setChainId(chainIdToSwitch);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Listen for account and chain changes
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else if (accounts[0] !== account) {
        setAccount(accounts[0]);
      }
    };

    const handleChainChanged = (chainIdHex) => {
      setChainId(parseInt(chainIdHex, 16));
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [account]);

  const value = {
    account,
    isConnected,
    provider,
    signer,
    chainId,
    isVerified,
    username,
    loading,
    error,
    connectWallet,
    disconnectWallet,
    switchNetwork,
    setIsVerified,
    setUsername,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within Web3Provider');
  }
  return context;
}
