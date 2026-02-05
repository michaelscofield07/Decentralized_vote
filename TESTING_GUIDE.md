# CommunityVoting Smart Contract - Testing Guide

## Overview

The `CommunityVoting` smart contract is a decentralized community voting system that enables users to register, get verified, create proposals, and vote. This guide covers how to test it.

## Contract Features

### Core Functions

1. **registerMember(memberId)** - Register as a community member
2. **verifyMember(memberAddress)** - Admin verifies a registered member
3. **createProposal(title, ipfsHash)** - Create a new proposal (verified members only)
4. **vote(proposalId, choice)** - Vote YES (1) or NO (2) on a proposal
5. **finalizeProposal(proposalId)** - Lock voting after deadline (admin only)

### Key Rules

- One member = one vote per proposal
- Members must be verified by admin to create proposals or vote
- Voting deadline enforced (default: 3 days)
- Optional membership duration requirement (default: 1 day)
- All actions emit events for frontend integration

---

## Quick Start: Running Tests

### 1. **Install Dependencies** (if not already done)

```bash
npm install
```

### 2. **Compile the Contract**

```bash
npx hardhat compile
```

### 3. **Run All Tests**

```bash
npx hardhat test
```

### 4. **Run Specific Test Suite**

```bash
# Run only registration tests
npx hardhat test test/CommunityVoting.ts --grep "Member Registration"

# Run only voting tests
npx hardhat test test/CommunityVoting.ts --grep "Voting"

# Run only finalization tests
npx hardhat test test/CommunityVoting.ts --grep "Finalization"
```

### 5. **Run with Coverage Report**

```bash
npx hardhat coverage
```

This generates a detailed coverage report showing which lines/functions are tested.

### 6. **Run with Gas Report**

```bash
npx hardhat test --grep "Integration Scenarios"
```

---

## Test Structure

The test suite is organized into 10 test suites with 45+ test cases:

### Test Suites

#### 1. **Member Registration**
- ✅ User can register with unique member ID
- ✅ Duplicate member IDs are rejected
- ✅ Same address cannot register twice
- ✅ Empty member IDs are rejected
- ✅ Member count increments correctly

**Key Assertion:**
```typescript
await communityVoting.connect(member1).registerMember("alice");
const member = await communityVoting.getMember(member1.address);
expect(member.memberId).to.equal("alice");
expect(member.isVerified).to.be.false;
```

#### 2. **Member Verification**
- ✅ Admin can verify registered members
- ✅ Non-admin cannot verify members
- ✅ Cannot verify unregistered members
- ✅ Members cannot be verified twice

**Key Assertion:**
```typescript
await communityVoting.connect(admin).verifyMember(member1.address);
const member = await communityVoting.getMember(member1.address);
expect(member.isVerified).to.be.true;
```

#### 3. **Proposal Creation**
- ✅ Verified members can create proposals
- ✅ Unverified members cannot create proposals
- ✅ Deadline is set correctly
- ✅ Empty titles/hashes are rejected

**Key Assertion:**
```typescript
const proposalId = await communityVoting.connect(member1).createProposal(
    "Test Proposal",
    "QmHash"
);
expect(await communityVoting.getTotalProposals()).to.equal(1n);
```

#### 4. **Voting**
- ✅ Verified members can vote YES (1) or NO (2)
- ✅ Unverified members cannot vote
- ✅ Members cannot vote twice on same proposal
- ✅ Invalid choices (not 1 or 2) are rejected
- ✅ One member = one vote constraint enforced

**Key Assertion:**
```typescript
await communityVoting.connect(member1).vote(0n, 1); // YES
const proposal = await communityVoting.getProposal(0n);
expect(proposal.yesVotes).to.equal(1n);
```

#### 5. **Voting Deadline**
- ✅ Voting is allowed before deadline
- ✅ Voting is blocked after deadline

**Key Assertion:**
```typescript
// Fast forward past deadline
const votingDuration = await communityVoting.votingDuration();
await ethers.provider.send("evm_increaseTime", [Number(votingDuration) + 1]);

// Voting should fail
await expect(communityVoting.connect(member2).vote(0n, 1))
    .to.be.revertedWith("Voting period has ended");
```

#### 6. **Proposal Finalization**
- ✅ Admin can finalize after deadline
- ✅ Cannot finalize before deadline
- ✅ Cannot finalize twice
- ✅ Cannot vote after finalization

**Key Assertion:**
```typescript
const votingDuration = await communityVoting.votingDuration();
await ethers.provider.send("evm_increaseTime", [Number(votingDuration) + 1]);
await ethers.provider.send("hardhat_mine", ["0x1"]);

await communityVoting.connect(admin).finalizeProposal(0n);
const proposal = await communityVoting.getProposal(0n);
expect(proposal.isFinalized).to.be.true;
```

#### 7. **Admin Management**
- ✅ Admin can set membership duration
- ✅ Admin can set voting duration
- ✅ Admin can transfer admin role
- ✅ Non-admin cannot perform admin operations

**Key Assertion:**
```typescript
const newDuration = 7n * 24n * 60n * 60n; // 7 days
await communityVoting.connect(admin).setVotingDuration(newDuration);
expect(await communityVoting.votingDuration()).to.equal(newDuration);
```

#### 8. **Membership Duration**
- ✅ Members cannot create proposals before duration is met
- ✅ Members can create proposals after duration is met
- ✅ Members cannot vote before duration is met

**Key Assertion:**
```typescript
await communityVoting.connect(admin).setMembershipMinDuration(1000n);
await communityVoting.connect(member1).registerMember("alice");

// Should fail before duration
await expect(
    communityVoting.connect(member1).createProposal("Test", "QmHash")
).to.be.revertedWith("Membership duration requirement not met");

// Should succeed after duration
await ethers.provider.send("evm_increaseTime", [1001]);
await communityVoting.connect(member1).createProposal("Test", "QmHash");
```

#### 9. **Voting Results**
- ✅ YES votes win if yesVotes > noVotes
- ✅ NO votes win otherwise
- ✅ Results are correctly determined

**Key Assertion:**
```typescript
await communityVoting.connect(member1).vote(0n, 1); // YES
await communityVoting.connect(member2).vote(0n, 1); // YES
await communityVoting.connect(member3).vote(0n, 2); // NO

// Finalize and check result
const result = await communityVoting.getVotingResult(0n);
expect(result.passed).to.be.true;
expect(result.yesVotes).to.equal(2n);
expect(result.noVotes).to.equal(1n);
```

#### 10. **Integration Scenarios**
- ✅ Complete voting cycle (register → verify → propose → vote → finalize)
- ✅ Multiple proposals can be created and tracked

---

## Running Individual Test Cases

### Example 1: Test Member Registration

```bash
npx hardhat test test/CommunityVoting.ts --grep "Should allow a user to register as a member"
```

### Example 2: Test Voting Constraint

```bash
npx hardhat test test/CommunityVoting.ts --grep "Should enforce one member = one vote"
```

### Example 3: Test Complete Cycle

```bash
npx hardhat test test/CommunityVoting.ts --grep "Should handle complete voting cycle"
```

---

## Test Events

The contract emits the following events that are tested:

```solidity
event MemberRegistered(address indexed memberAddress, string memberId, uint256 timestamp)
event MemberVerified(address indexed memberAddress, address indexed admin, uint256 timestamp)
event ProposalCreated(
    uint256 indexed proposalId,
    address indexed creator,
    string title,
    string ipfsHash,
    uint256 deadline,
    uint256 timestamp
)
event VoteCasted(
    uint256 indexed proposalId,
    address indexed voter,
    uint8 choice, // 1 = YES, 2 = NO
    uint256 timestamp
)
event ProposalFinalized(
    uint256 indexed proposalId,
    uint256 yesVotes,
    uint256 noVotes,
    bool passed,
    uint256 timestamp
)
event MembershipMinDurationUpdated(uint256 newDuration)
event VotingDurationUpdated(uint256 newDuration)
```

---

## Hardhat Commands Reference

### Compile Contract
```bash
npx hardhat compile
```

### Run Tests
```bash
npx hardhat test                                    # Run all tests
npx hardhat test test/CommunityVoting.ts          # Run specific file
npx hardhat test --grep "Registration"             # Run matching tests
```

### Generate Coverage Report
```bash
npx hardhat coverage
```

### Check for TypeScript Errors
```bash
npx hardhat typecheck
```

### Clean Build Artifacts
```bash
npx hardhat clean
```

### Deploy to Local Network (for later)
```bash
npx hardhat run scripts/deploy.ts --network localhost
```

---

## Test Execution Flow

### Before Each Test (`beforeEach`)
1. Deploy a new instance of `CommunityVoting`
2. Get 5 signers: admin, member1, member2, member3, nonMember
3. Reset state for clean test isolation

### During Each Test
1. Perform contract interactions (register, verify, propose, vote, etc.)
2. Assert expected outcomes (events, state changes)
3. Assert error conditions (reverted transactions)

### Test Patterns Used

#### Pattern 1: Event Testing
```typescript
await expect(tx)
    .to.emit(communityVoting, "MemberRegistered")
    .withArgs(member1.address, "alice", expect.any(BigInt));
```

#### Pattern 2: Revert Testing
```typescript
await expect(
    communityVoting.connect(member1).registerMember("alice")
).to.be.revertedWith("Member already registered");
```

#### Pattern 3: State Assertion
```typescript
const member = await communityVoting.getMember(member1.address);
expect(member.isVerified).to.be.true;
```

#### Pattern 4: Time Manipulation
```typescript
// Fast forward time for deadline testing
const votingDuration = await communityVoting.votingDuration();
await ethers.provider.send("evm_increaseTime", [Number(votingDuration) + 1]);
await ethers.provider.send("hardhat_mine", ["0x1"]); // Mine a block
```

---

## Debugging Tests

### Run with Full Error Output
```bash
npx hardhat test 2>&1 | more
```

### Run a Single Test File
```bash
npx hardhat test test/CommunityVoting.ts
```

### Enable Debug Mode (in test file)
```typescript
// Add to test
console.log("Debug info:", await communityVoting.getProposal(0n));
```

### Check Contract State
```bash
npx hardhat console
> const c = await ethers.getContractFactory("CommunityVoting");
> const contract = c.attach("<address>");
> await contract.getTotalMembers();
```

---

## Expected Test Results

When all tests pass, you should see output like:

```
CommunityVoting
  Member Registration
    ✓ Should allow a user to register as a member
    ✓ Should prevent duplicate member IDs
    ✓ Should prevent same address from registering twice
    ✓ Should reject empty member ID
    ✓ Should increment member count
  Member Verification
    ✓ Should allow admin to verify a member
    ✓ Should prevent non-admin from verifying members
    ...

45 passing (2s)
```

---

## Next Steps

1. ✅ **Understand the contract** - Review [CommunityVoting.sol](../contracts/CommunityVoting.sol)
2. ✅ **Run tests** - Execute `npx hardhat test`
3. ✅ **Modify tests** - Add custom test cases for your use cases
4. ✅ **Deploy** - Use Hardhat Ignition for deployment scripts
5. ✅ **Frontend** - Connect with React + ethers.js using the ABI
6. ✅ **Backend** - Listen to events and serve API endpoints

---

## Test Coverage

The test suite covers:
- ✅ All public functions
- ✅ All modifiers and access control
- ✅ All events
- ✅ Edge cases (empty strings, invalid choices, etc.)
- ✅ State transitions
- ✅ Time-based logic (deadlines)
- ✅ Complex scenarios (multiple proposals, votes)

**Target Coverage: >95%**

Run `npx hardhat coverage` to see detailed coverage metrics.
