import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("CommunityVoting", function () {
    let communityVoting: any;
    let admin: any;
    let member1: any;
    let member2: any;
    let member3: any;
    let nonMember: any;

    beforeEach(async function () {
        [admin, member1, member2, member3, nonMember] = await ethers.getSigners();
        communityVoting = await ethers.deployContract("CommunityVoting");
    });

    // ============ Registration Tests ============

    describe("Member Registration", function () {
        it("Should allow a user to register as a member", async function () {
            await expect(communityVoting.connect(member1).registerMember("alice"))
                .to.emit(communityVoting, "MemberRegistered");
            // Verify event was emitted with correct member ID

            const member = await communityVoting.getMember(member1.address);
            expect(member.memberId).to.equal("alice");
            expect(member.isVerified).to.be.false;
            expect(member.totalVotes).to.equal(0n);
        });

        it("Should prevent duplicate member IDs", async function () {
            await communityVoting.connect(member1).registerMember("alice");
            
            await expect(
                communityVoting.connect(member2).registerMember("alice")
            ).to.be.revertedWith("Member ID already taken");
        });

        it("Should prevent same address from registering twice", async function () {
            await communityVoting.connect(member1).registerMember("alice");
            
            await expect(
                communityVoting.connect(member1).registerMember("bob")
            ).to.be.revertedWith("Member already registered");
        });

        it("Should reject empty member ID", async function () {
            await expect(
                communityVoting.connect(member1).registerMember("")
            ).to.be.revertedWith("Member ID cannot be empty");
        });

        it("Should increment member count", async function () {
            expect(await communityVoting.getTotalMembers()).to.equal(0n);
            
            await communityVoting.connect(member1).registerMember("alice");
            expect(await communityVoting.getTotalMembers()).to.equal(1n);
            
            await communityVoting.connect(member2).registerMember("bob");
            expect(await communityVoting.getTotalMembers()).to.equal(2n);
        });
    });

    // ============ Member Verification Tests ============

    describe("Member Verification", function () {
        beforeEach(async function () {
            await communityVoting.connect(member1).registerMember("alice");
            await communityVoting.connect(member2).registerMember("bob");
        });

        it("Should allow admin to verify a member", async function () {
            await expect(communityVoting.connect(admin).verifyMember(member1.address))
                .to.emit(communityVoting, "MemberVerified");

            const member = await communityVoting.getMember(member1.address);
            expect(member.isVerified).to.be.true;
        });

        it("Should prevent non-admin from verifying members", async function () {
            await expect(
                communityVoting.connect(member1).verifyMember(member2.address)
            ).to.be.revertedWith("Only admin can perform this action");
        });

        it("Should prevent verifying non-registered member", async function () {
            await expect(
                communityVoting.connect(admin).verifyMember(nonMember.address)
            ).to.be.revertedWith("Member not registered");
        });

        it("Should prevent double verification", async function () {
            await communityVoting.connect(admin).verifyMember(member1.address);
            
            await expect(
                communityVoting.connect(admin).verifyMember(member1.address)
            ).to.be.revertedWith("Member already verified");
        });
    });

    // ============ Proposal Creation Tests ============

    describe("Proposal Creation", function () {
        beforeEach(async function () {
            // Set membership duration to 0 for proposal creation tests
            await communityVoting.connect(admin).setMembershipMinDuration(0n);
            
            await communityVoting.connect(member1).registerMember("alice");
            await communityVoting.connect(member2).registerMember("bob");
            await communityVoting.connect(admin).verifyMember(member1.address);
            await communityVoting.connect(admin).verifyMember(member2.address);
        });

        it("Should allow verified member to create a proposal", async function () {
            const tx = communityVoting.connect(member1).createProposal(
                "Increase community fund",
                "Qm123456789abcdef"
            );

            await expect(tx)
                .to.emit(communityVoting, "ProposalCreated");

            expect(await communityVoting.getTotalProposals()).to.equal(1n);
        });

        it("Should prevent unverified member from creating proposal", async function () {
            // member3 is registered but not verified
            await communityVoting.connect(member3).registerMember("charlie");
            
            await expect(
                communityVoting.connect(member3).createProposal(
                    "Test Proposal",
                    "QmHash"
                )
            ).to.be.revertedWith("Only verified members can perform this action");
        });

        it("Should set correct deadline for proposal", async function () {
            const votingDuration = await communityVoting.votingDuration();
            const blockBefore = await ethers.provider.getBlock("latest");
            
            await communityVoting.connect(member1).createProposal(
                "Test Proposal",
                "QmHash"
            );

            const blockAfter = await ethers.provider.getBlock("latest");
            const proposal = await communityVoting.getProposal(0n);
            
            expect(proposal.deadline).to.be.gte(
                BigInt(blockBefore!.timestamp) + votingDuration
            );
            expect(proposal.deadline).to.be.lte(
                BigInt(blockAfter!.timestamp) + votingDuration
            );
        });

        it("Should reject empty title", async function () {
            await expect(
                communityVoting.connect(member1).createProposal("", "QmHash")
            ).to.be.revertedWith("Title cannot be empty");
        });

        it("Should reject empty IPFS hash", async function () {
            await expect(
                communityVoting.connect(member1).createProposal("Title", "")
            ).to.be.revertedWith("IPFS hash cannot be empty");
        });
    });

    // ============ Voting Tests ============

    describe("Voting", function () {
        beforeEach(async function () {
            // Set membership duration to 0 for voting tests
            await communityVoting.connect(admin).setMembershipMinDuration(0n);
            
            // Register and verify members
            await communityVoting.connect(member1).registerMember("alice");
            await communityVoting.connect(member2).registerMember("bob");
            await communityVoting.connect(member3).registerMember("charlie");
            
            await communityVoting.connect(admin).verifyMember(member1.address);
            await communityVoting.connect(admin).verifyMember(member2.address);
            await communityVoting.connect(admin).verifyMember(member3.address);

            // Create a proposal
            await communityVoting.connect(member1).createProposal(
                "Test Proposal",
                "QmHash"
            );
        });

        it("Should allow verified member to vote YES", async function () {
            await expect(communityVoting.connect(member1).vote(0n, 1))
                .to.emit(communityVoting, "VoteCasted");

            const proposal = await communityVoting.getProposal(0n);
            expect(proposal.yesVotes).to.equal(1n);
            expect(proposal.noVotes).to.equal(0n);
        });

        it("Should allow verified member to vote NO", async function () {
            await expect(communityVoting.connect(member2).vote(0n, 2))
                .to.emit(communityVoting, "VoteCasted");

            const proposal = await communityVoting.getProposal(0n);
            expect(proposal.yesVotes).to.equal(0n);
            expect(proposal.noVotes).to.equal(1n);
        });

        it("Should prevent unverified member from voting", async function () {
            const unverifiedMember = nonMember;
            await communityVoting.connect(unverifiedMember).registerMember("david");

            await expect(
                communityVoting.connect(unverifiedMember).vote(0n, 1)
            ).to.be.revertedWith("Only verified members can perform this action");
        });

        it("Should prevent double voting", async function () {
            await communityVoting.connect(member1).vote(0n, 1);
            
            await expect(
                communityVoting.connect(member1).vote(0n, 2)
            ).to.be.revertedWith("Member has already voted on this proposal");
        });

        it("Should reject invalid choice", async function () {
            await expect(
                communityVoting.connect(member1).vote(0n, 3)
            ).to.be.revertedWith("Invalid choice: 1 for YES, 2 for NO");
        });

        it("Should enforce one member = one vote per proposal", async function () {
            // Member1 votes YES
            await communityVoting.connect(member1).vote(0n, 1);
            
            // Same member tries to vote again - should fail
            await expect(
                communityVoting.connect(member1).vote(0n, 1)
            ).to.be.revertedWith("Member has already voted on this proposal");
            
            // Other members can vote
            await communityVoting.connect(member2).vote(0n, 1);
            await communityVoting.connect(member3).vote(0n, 2);
            
            const proposal = await communityVoting.getProposal(0n);
            expect(proposal.yesVotes).to.equal(2n);
            expect(proposal.noVotes).to.equal(1n);
        });

        it("Should track total votes per member", async function () {
            await communityVoting.connect(member1).vote(0n, 1);
            let member = await communityVoting.getMember(member1.address);
            expect(member.totalVotes).to.equal(1n);

            // Create another proposal and vote
            await communityVoting.connect(member2).createProposal(
                "Another Proposal",
                "QmHash2"
            );
            
            // Skip time to ensure membership duration is met
            await ethers.provider.send("hardhat_mine", ["0x1"]);
            
            await communityVoting.connect(member1).vote(1n, 2);
            member = await communityVoting.getMember(member1.address);
            expect(member.totalVotes).to.equal(2n);
        });

        it("Should track who voted on each proposal", async function () {
            expect(await communityVoting.hasVotedOnProposal(0n, member1.address)).to.be.false;
            
            await communityVoting.connect(member1).vote(0n, 1);
            
            expect(await communityVoting.hasVotedOnProposal(0n, member1.address)).to.be.true;
            expect(await communityVoting.hasVotedOnProposal(0n, member2.address)).to.be.false;
        });
    });

    // ============ Voting Deadline Tests ============

    describe("Voting Deadline", function () {
        beforeEach(async function () {
            // Set membership duration to 0
            await communityVoting.connect(admin).setMembershipMinDuration(0n);
            
            await communityVoting.connect(member1).registerMember("alice");
            await communityVoting.connect(member2).registerMember("bob");
            await communityVoting.connect(admin).verifyMember(member1.address);
            await communityVoting.connect(admin).verifyMember(member2.address);

            await communityVoting.connect(member1).createProposal(
                "Test Proposal",
                "QmHash"
            );
        });

        it("Should prevent voting after deadline", async function () {
            // Allow voting before deadline
            await communityVoting.connect(member1).vote(0n, 1);

            // Fast forward time beyond voting duration
            const votingDuration = await communityVoting.votingDuration();
            await ethers.provider.send("hardhat_mine", ["0x100"]); // Mine blocks
            await ethers.provider.send("evm_increaseTime", [Number(votingDuration) + 1]);

            // Try to vote after deadline
            await expect(
                communityVoting.connect(member2).vote(0n, 1)
            ).to.be.revertedWith("Voting period has ended");
        });
    });

    // ============ Proposal Finalization Tests ============

    describe("Proposal Finalization", function () {
        beforeEach(async function () {
            // Set membership duration to 0
            await communityVoting.connect(admin).setMembershipMinDuration(0n);
            
            await communityVoting.connect(member1).registerMember("alice");
            await communityVoting.connect(member2).registerMember("bob");
            await communityVoting.connect(member3).registerMember("charlie");
            
            await communityVoting.connect(admin).verifyMember(member1.address);
            await communityVoting.connect(admin).verifyMember(member2.address);
            await communityVoting.connect(admin).verifyMember(member3.address);

            await communityVoting.connect(member1).createProposal(
                "Test Proposal",
                "QmHash"
            );
        });

        it("Should allow admin to finalize proposal after deadline", async function () {
            // Cast votes
            await communityVoting.connect(member1).vote(0n, 1);
            await communityVoting.connect(member2).vote(0n, 1);
            await communityVoting.connect(member3).vote(0n, 2);

            // Fast forward past deadline
            const votingDuration = await communityVoting.votingDuration();
            await ethers.provider.send("evm_increaseTime", [Number(votingDuration) + 1]);
            await ethers.provider.send("hardhat_mine", ["0x1"]);

            // Finalize proposal
            await expect(communityVoting.connect(admin).finalizeProposal(0n))
                .to.emit(communityVoting, "ProposalFinalized");

            const proposal = await communityVoting.getProposal(0n);
            expect(proposal.isFinalized).to.be.true;
        });

        it("Should prevent finalization before deadline", async function () {
            await communityVoting.connect(member1).vote(0n, 1);

            await expect(
                communityVoting.connect(admin).finalizeProposal(0n)
            ).to.be.revertedWith("Voting period not yet ended");
        });

        it("Should prevent double finalization", async function () {
            // Fast forward past deadline
            const votingDuration = await communityVoting.votingDuration();
            await ethers.provider.send("evm_increaseTime", [Number(votingDuration) + 1]);
            await ethers.provider.send("hardhat_mine", ["0x1"]);

            await communityVoting.connect(admin).finalizeProposal(0n);

            // Try to finalize again
            await expect(
                communityVoting.connect(admin).finalizeProposal(0n)
            ).to.be.revertedWith("Proposal is already finalized");
        });

        it("Should prevent voting after finalization", async function () {
            // Fast forward past deadline
            const votingDuration = await communityVoting.votingDuration();
            await ethers.provider.send("evm_increaseTime", [Number(votingDuration) + 1]);
            await ethers.provider.send("hardhat_mine", ["0x1"]);

            await communityVoting.connect(admin).finalizeProposal(0n);

            // Try to vote on finalized proposal
            await expect(
                communityVoting.connect(member1).vote(0n, 1)
            ).to.be.revertedWith("Proposal is already finalized");
        });

        it("Should correctly determine proposal outcome (YES wins)", async function () {
            await communityVoting.connect(member1).vote(0n, 1); // YES
            await communityVoting.connect(member2).vote(0n, 1); // YES
            await communityVoting.connect(member3).vote(0n, 2); // NO

            const votingDuration = await communityVoting.votingDuration();
            await ethers.provider.send("evm_increaseTime", [Number(votingDuration) + 1]);
            await ethers.provider.send("hardhat_mine", ["0x1"]);

            await communityVoting.connect(admin).finalizeProposal(0n);

            const result = await communityVoting.getVotingResult(0n);
            expect(result.passed).to.be.true;
            expect(result.yesVotes).to.equal(2n);
            expect(result.noVotes).to.equal(1n);
        });

        it("Should correctly determine proposal outcome (NO wins)", async function () {
            await communityVoting.connect(member1).vote(0n, 2); // NO
            await communityVoting.connect(member2).vote(0n, 2); // NO
            await communityVoting.connect(member3).vote(0n, 1); // YES

            const votingDuration = await communityVoting.votingDuration();
            await ethers.provider.send("evm_increaseTime", [Number(votingDuration) + 1]);
            await ethers.provider.send("hardhat_mine", ["0x1"]);

            await communityVoting.connect(admin).finalizeProposal(0n);

            const result = await communityVoting.getVotingResult(0n);
            expect(result.passed).to.be.false;
        });
    });

    // ============ Admin Management Tests ============

    describe("Admin Functions", function () {
        it("Should allow admin to set membership duration", async function () {
            const newDuration = 7n * 24n * 60n * 60n; // 7 days in seconds
            
            await expect(communityVoting.connect(admin).setMembershipMinDuration(newDuration))
                .to.emit(communityVoting, "MembershipMinDurationUpdated")
                .withArgs(newDuration);

            expect(await communityVoting.membershipMinDuration()).to.equal(newDuration);
        });

        it("Should allow admin to set voting duration", async function () {
            const newDuration = 7n * 24n * 60n * 60n; // 7 days in seconds
            
            await expect(communityVoting.connect(admin).setVotingDuration(newDuration))
                .to.emit(communityVoting, "VotingDurationUpdated")
                .withArgs(newDuration);

            expect(await communityVoting.votingDuration()).to.equal(newDuration);
        });

        it("Should reject zero voting duration", async function () {
            await expect(
                communityVoting.connect(admin).setVotingDuration(0n)
            ).to.be.revertedWith("Voting duration must be greater than 0");
        });

        it("Should prevent non-admin from setting durations", async function () {
            await expect(
                communityVoting.connect(member1).setMembershipMinDuration(1000n)
            ).to.be.revertedWith("Only admin can perform this action");
        });

        it("Should allow admin to transfer role", async function () {
            const newAdmin = member1;
            await communityVoting.connect(admin).transferAdmin(newAdmin.address);

            expect(await communityVoting.admin()).to.equal(newAdmin.address);
        });

        it("Should prevent non-admin from transferring admin role", async function () {
            await expect(
                communityVoting.connect(member1).transferAdmin(member2.address)
            ).to.be.revertedWith("Only admin can perform this action");
        });
    });

    // ============ Membership Duration Tests ============

    describe("Membership Duration Requirement", function () {
        beforeEach(async function () {
            // Set membership duration to 1000 seconds
            await communityVoting.connect(admin).setMembershipMinDuration(1000n);
            
            await communityVoting.connect(member1).registerMember("alice");
            await communityVoting.connect(admin).verifyMember(member1.address);
        });

        it("Should prevent creating proposal before membership duration", async function () {
            await expect(
                communityVoting.connect(member1).createProposal("Test", "QmHash")
            ).to.be.revertedWith("Membership duration requirement not met");
        });

        it("Should allow creating proposal after membership duration", async function () {
            // Fast forward time
            await ethers.provider.send("evm_increaseTime", [1001]);
            await ethers.provider.send("hardhat_mine", ["0x1"]);

            const tx = communityVoting.connect(member1).createProposal(
                "Test Proposal",
                "QmHash"
            );

            await expect(tx).to.emit(communityVoting, "ProposalCreated");
        });

        it("Should prevent voting before membership duration", async function () {
            await communityVoting.connect(admin).setMembershipMinDuration(1n);
            
            await communityVoting.connect(member1).createProposal("Test", "QmHash");
            
            // Reset to 1000 seconds requirement
            await communityVoting.connect(admin).setMembershipMinDuration(1000n);

            await expect(
                communityVoting.connect(member1).vote(0n, 1)
            ).to.be.revertedWith("Membership duration requirement not met");
        });
    });

    // ============ Integration Tests ============

    describe("Integration Scenarios", function () {
        it("Should handle complete voting cycle", async function () {
            // Setup: Register and verify members
            await communityVoting.connect(admin).setMembershipMinDuration(0n);
            
            await communityVoting.connect(member1).registerMember("alice");
            await communityVoting.connect(member2).registerMember("bob");
            await communityVoting.connect(member3).registerMember("charlie");
            
            await communityVoting.connect(admin).verifyMember(member1.address);
            await communityVoting.connect(admin).verifyMember(member2.address);
            await communityVoting.connect(admin).verifyMember(member3.address);

            // Create proposal
            await communityVoting.connect(member1).createProposal(
                "Fund community initiative",
                "QmProposalHash"
            );

            // Members vote
            await communityVoting.connect(member1).vote(0n, 1); // YES
            await communityVoting.connect(member2).vote(0n, 1); // YES
            await communityVoting.connect(member3).vote(0n, 2); // NO

            // Fast forward and finalize
            const votingDuration = await communityVoting.votingDuration();
            await ethers.provider.send("evm_increaseTime", [Number(votingDuration) + 1]);
            await ethers.provider.send("hardhat_mine", ["0x1"]);

            await communityVoting.connect(admin).finalizeProposal(0n);

            // Verify final state
            const proposal = await communityVoting.getProposal(0n);
            const result = await communityVoting.getVotingResult(0n);

            expect(proposal.isFinalized).to.be.true;
            expect(result.passed).to.be.true;
            expect(result.yesVotes).to.equal(2n);
            expect(result.noVotes).to.equal(1n);
        });

        it("Should allow multiple proposals in sequence", async function () {
            // Setup
            await communityVoting.connect(admin).setMembershipMinDuration(0n);
            
            await communityVoting.connect(member1).registerMember("alice");
            await communityVoting.connect(member2).registerMember("bob");
            await communityVoting.connect(admin).verifyMember(member1.address);
            await communityVoting.connect(admin).verifyMember(member2.address);

            // Create multiple proposals
            const proposalIds = [];
            
            for (let i = 0; i < 3; i++) {
                const tx = await communityVoting.connect(member1).createProposal(
                    `Proposal ${i + 1}`,
                    `QmHash${i}`
                );
                proposalIds.push(i);
            }

            expect(await communityVoting.getTotalProposals()).to.equal(3n);

            // Verify all proposals exist
            for (let i = 0; i < 3; i++) {
                const proposal = await communityVoting.getProposal(i);
                expect(proposal.title).to.equal(`Proposal ${i + 1}`);
            }
        });
    });
});
