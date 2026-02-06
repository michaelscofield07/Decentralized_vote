// Utility functions for blockchain interactions and formatting

export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
};

export const formatDate = (timestamp) => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleString();
};

export const formatPercent = (value, total) => {
  if (total === 0) return '0%';
  return `${Math.round((value / total) * 100)}%`;
};

export const isValidAddress = (address) => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

export const shortenText = (text, length = 50) => {
  if (!text) return '';
  return text.length > length ? `${text.substring(0, length)}...` : text;
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const getExplorerURL = (chainId) => {
  const explorers = {
    1: 'https://etherscan.io',
    11155111: 'https://sepolia.etherscan.io',
    31337: 'http://localhost:8545', // Local Hardhat
  };
  return explorers[chainId] || 'https://etherscan.io';
};

export const getTxLink = (chainId, txHash) => {
  const explorerURL = getExplorerURL(chainId);
  return `${explorerURL}/tx/${txHash}`;
};

export const getAddressLink = (chainId, address) => {
  const explorerURL = getExplorerURL(chainId);
  return `${explorerURL}/address/${address}`;
};
