import { useWeb3 } from '../context/Web3Context';
import { COMMUNITY_VOTING_ABI } from '../contracts/abi';
import { Contract } from 'ethers';

export function useContract() {
  const { provider, signer, account } = useWeb3();

  const getContract = () => {
    if (!signer) return null;

    const contractAddress = import.meta.env.VITE_VOTING_CONTRACT_ADDRESS;
    if (!contractAddress || contractAddress === '0x0000000000000000000000000000000000000000') {
      console.warn('Contract address not configured');
      return null;
    }

    return new Contract(contractAddress, COMMUNITY_VOTING_ABI, signer);
  };

  const registerResident = async (flatNumber) => {
    const contract = getContract();
    if (!contract) throw new Error('Contract not initialized');
    
    const tx = await contract.registerResident(flatNumber);
    return tx.wait();
  };

  const createProposal = async (title, ipfsHash) => {
    const contract = getContract();
    if (!contract) throw new Error('Contract not initialized');
    
    const tx = await contract.createProposal(title, ipfsHash);
    return tx.wait();
  };

  const vote = async (proposalId, choice) => {
    const contract = getContract();
    if (!contract) throw new Error('Contract not initialized');
    
    const tx = await contract.vote(proposalId, choice === 'yes');
    return tx.wait();
  };

  const getProposals = async () => {
    const contract = getContract();
    if (!contract) throw new Error('Contract not initialized');
    
    return contract.getProposals();
  };

  const isVerified = async (address) => {
    const contract = getContract();
    if (!contract) throw new Error('Contract not initialized');
    
    return contract.isVerified(address || account);
  };

  return {
    getContract,
    registerResident,
    createProposal,
    vote,
    getProposals,
    isVerified,
  };
}

export default useContract;
