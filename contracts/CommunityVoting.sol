// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title CommunityVoting
 * @dev A decentralized community voting system DApp
 * Allows community members to register, get verified by admins, create proposals, and vote
 */
contract CommunityVoting {
    
    // ============ State Variables ============
    
    address public admin;
    uint256 public votingDuration = 3 days; // Default voting duration
    uint256 public membershipMinDuration = 1 days; // Minimum time before member can vote (optional)
    
    // Member tracking
    struct Member {
        address memberAddress;
        string memberId;
        bool isVerified;
        uint256 registrationTime;
        uint256 totalVotes;
    }
    
    // Proposal tracking
    struct Proposal {
        uint256 proposalId;
        address creator;
        string title;
        string ipfsHash;
        uint256 createdAt;
        uint256 deadline;
        bool isFinalized;
        uint256 yesVotes;
        uint256 noVotes;
    }
    
    // Storage mappings
    mapping(address => Member) public members;
    mapping(string => address) public memberIdToAddress; // memberId => address mapping
    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted; // proposalId => (member => voted)
    mapping(uint256 => mapping(address => uint8)) public votes; // proposalId => (member => choice: 1=yes, 2=no)
    
    uint256 public memberCount = 0;
    uint256 public proposalCount = 0;
    
    // ============ Events ============
    
    event MemberRegistered(address indexed memberAddress, string memberId, uint256 timestamp);
    event MemberVerified(address indexed memberAddress, address indexed admin, uint256 timestamp);
    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed creator,
        string title,
        string ipfsHash,
        uint256 deadline,
        uint256 timestamp
    );
    event VoteCasted(
        uint256 indexed proposalId,
        address indexed voter,
        uint8 choice, // 1 = YES, 2 = NO
        uint256 timestamp
    );
    event ProposalFinalized(
        uint256 indexed proposalId,
        uint256 yesVotes,
        uint256 noVotes,
        bool passed,
        uint256 timestamp
    );
    event MembershipMinDurationUpdated(uint256 newDuration);
    event VotingDurationUpdated(uint256 newDuration);
    
    // ============ Modifiers ============
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier onlyVerifiedMember() {
        require(members[msg.sender].isVerified, "Only verified members can perform this action");
        _;
    }
    
    modifier onlyRegisteredMember() {
        require(members[msg.sender].registrationTime != 0, "Member not registered");
        _;
    }
    
    modifier membershipDurationMet() {
        require(
            block.timestamp >= members[msg.sender].registrationTime + membershipMinDuration,
            "Membership duration requirement not met"
        );
        _;
    }
    
    modifier proposalExists(uint256 _proposalId) {
        require(_proposalId < proposalCount, "Proposal does not exist");
        _;
    }
    
    modifier proposalNotFinalized(uint256 _proposalId) {
        require(!proposals[_proposalId].isFinalized, "Proposal is already finalized");
        _;
    }
    
    modifier votingStillActive(uint256 _proposalId) {
        require(block.timestamp <= proposals[_proposalId].deadline, "Voting period has ended");
        _;
    }
    
    // ============ Constructor ============
    
    constructor() {
        admin = msg.sender;
    }
    
    // ============ Admin Functions ============
    
    /**
     * @dev Admin verifies a registered member
     * @param _memberAddress Address of the member to verify
     */
    function verifyMember(address _memberAddress) external onlyAdmin {
        require(_memberAddress != address(0), "Invalid member address");
        require(members[_memberAddress].registrationTime != 0, "Member not registered");
        require(!members[_memberAddress].isVerified, "Member already verified");
        
        members[_memberAddress].isVerified = true;
        
        emit MemberVerified(_memberAddress, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Admin updates minimum membership duration before voting is allowed
     * @param _newDuration New duration in seconds
     */
    function setMembershipMinDuration(uint256 _newDuration) external onlyAdmin {
        membershipMinDuration = _newDuration;
        emit MembershipMinDurationUpdated(_newDuration);
    }
    
    /**
     * @dev Admin updates voting duration for new proposals
     * @param _newDuration New duration in seconds
     */
    function setVotingDuration(uint256 _newDuration) external onlyAdmin {
        require(_newDuration > 0, "Voting duration must be greater than 0");
        votingDuration = _newDuration;
        emit VotingDurationUpdated(_newDuration);
    }
    
    /**
     * @dev Transfer admin role to another address
     * @param _newAdmin Address of new admin
     */
    function transferAdmin(address _newAdmin) external onlyAdmin {
        require(_newAdmin != address(0), "Invalid admin address");
        admin = _newAdmin;
    }
    
    // ============ Member Registration ============
    
    /**
     * @dev Register as a community member
     * @param _memberId Unique member identifier (username, email, etc.)
     */
    function registerMember(string memory _memberId) external {
        require(bytes(_memberId).length > 0, "Member ID cannot be empty");
        require(members[msg.sender].registrationTime == 0, "Member already registered");
        require(memberIdToAddress[_memberId] == address(0), "Member ID already taken");
        
        members[msg.sender] = Member({
            memberAddress: msg.sender,
            memberId: _memberId,
            isVerified: false,
            registrationTime: block.timestamp,
            totalVotes: 0
        });
        
        memberIdToAddress[_memberId] = msg.sender;
        memberCount++;
        
        emit MemberRegistered(msg.sender, _memberId, block.timestamp);
    }
    
    // ============ Proposal Functions ============
    
    /**
     * @dev Create a new proposal (only verified members)
     * @param _title Proposal title
     * @param _ipfsHash IPFS hash of full proposal details
     */
    function createProposal(string memory _title, string memory _ipfsHash)
        external
        onlyVerifiedMember
        membershipDurationMet
        returns (uint256)
    {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        uint256 proposalId = proposalCount;
        uint256 deadline = block.timestamp + votingDuration;
        
        proposals[proposalId] = Proposal({
            proposalId: proposalId,
            creator: msg.sender,
            title: _title,
            ipfsHash: _ipfsHash,
            createdAt: block.timestamp,
            deadline: deadline,
            isFinalized: false,
            yesVotes: 0,
            noVotes: 0
        });
        
        proposalCount++;
        
        emit ProposalCreated(proposalId, msg.sender, _title, _ipfsHash, deadline, block.timestamp);
        
        return proposalId;
    }
    
    // ============ Voting Functions ============
    
    /**
     * @dev Cast a vote on a proposal
     * @param _proposalId ID of the proposal
     * @param _choice 1 for YES, 2 for NO
     */
    function vote(uint256 _proposalId, uint8 _choice)
        external
        onlyVerifiedMember
        membershipDurationMet
        proposalExists(_proposalId)
        proposalNotFinalized(_proposalId)
        votingStillActive(_proposalId)
    {
        require(_choice == 1 || _choice == 2, "Invalid choice: 1 for YES, 2 for NO");
        require(!hasVoted[_proposalId][msg.sender], "Member has already voted on this proposal");
        
        hasVoted[_proposalId][msg.sender] = true;
        votes[_proposalId][msg.sender] = _choice;
        members[msg.sender].totalVotes++;
        
        if (_choice == 1) {
            proposals[_proposalId].yesVotes++;
        } else {
            proposals[_proposalId].noVotes++;
        }
        
        emit VoteCasted(_proposalId, msg.sender, _choice, block.timestamp);
    }
    
    /**
     * @dev Finalize a proposal and lock voting
     * @param _proposalId ID of the proposal to finalize
     */
    function finalizeProposal(uint256 _proposalId)
        external
        onlyAdmin
        proposalExists(_proposalId)
        proposalNotFinalized(_proposalId)
    {
        require(block.timestamp > proposals[_proposalId].deadline, "Voting period not yet ended");
        
        proposals[_proposalId].isFinalized = true;
        
        bool proposalPassed = proposals[_proposalId].yesVotes > proposals[_proposalId].noVotes;
        
        emit ProposalFinalized(
            _proposalId,
            proposals[_proposalId].yesVotes,
            proposals[_proposalId].noVotes,
            proposalPassed,
            block.timestamp
        );
    }
    
    // ============ View Functions ============
    
    /**
     * @dev Get member information
     * @param _memberAddress Address of the member
     */
    function getMember(address _memberAddress)
        external
        view
        returns (
            string memory memberId,
            bool isVerified,
            uint256 registrationTime,
            uint256 totalVotes
        )
    {
        Member memory member = members[_memberAddress];
        return (member.memberId, member.isVerified, member.registrationTime, member.totalVotes);
    }
    
    /**
     * @dev Get proposal information
     * @param _proposalId ID of the proposal
     */
    function getProposal(uint256 _proposalId)
        external
        view
        proposalExists(_proposalId)
        returns (
            address creator,
            string memory title,
            string memory ipfsHash,
            uint256 createdAt,
            uint256 deadline,
            bool isFinalized,
            uint256 yesVotes,
            uint256 noVotes
        )
    {
        Proposal memory proposal = proposals[_proposalId];
        return (
            proposal.creator,
            proposal.title,
            proposal.ipfsHash,
            proposal.createdAt,
            proposal.deadline,
            proposal.isFinalized,
            proposal.yesVotes,
            proposal.noVotes
        );
    }
    
    /**
     * @dev Check if a member has voted on a proposal
     * @param _proposalId ID of the proposal
     * @param _memberAddress Address of the member
     */
    function hasVotedOnProposal(uint256 _proposalId, address _memberAddress)
        external
        view
        proposalExists(_proposalId)
        returns (bool)
    {
        return hasVoted[_proposalId][_memberAddress];
    }
    
    /**
     * @dev Get all members count
     */
    function getTotalMembers() external view returns (uint256) {
        return memberCount;
    }
    
    /**
     * @dev Get all proposals count
     */
    function getTotalProposals() external view returns (uint256) {
        return proposalCount;
    }
    
    /**
     * @dev Get voting result for a proposal
     * @param _proposalId ID of the proposal
     */
    function getVotingResult(uint256 _proposalId)
        external
        view
        proposalExists(_proposalId)
        returns (
            uint256 yesVotes,
            uint256 noVotes,
            bool passed,
            bool isFinalized
        )
    {
        Proposal memory proposal = proposals[_proposalId];
        bool proposalPassed = proposal.yesVotes > proposal.noVotes;
        return (proposal.yesVotes, proposal.noVotes, proposalPassed, proposal.isFinalized);
    }
}
