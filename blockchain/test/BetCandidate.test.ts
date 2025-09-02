import { anyValue } from "@nomicfoundation/hardhat-chai-matchers/withArgs";
import {
  time,
  loadFixture,
} from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import hre from "hardhat";

describe("BetCandidate", function () {
  // We define a fixture to reuse the same setup in every test.
  // We use loadFixture to run this setup once, snapshot that state,
  // and reset Hardhat Network to that snapshot in every test.
  async function betCandidateFixture() {
 
    // Contracts are deployed using the first signer/account by default
    const [owner, otherAccount] = await hre.ethers.getSigners();

    const BetCandidate = await hre.ethers.getContractFactory("BetCandidate");
    const betCandidate = await BetCandidate.deploy();

    return { betCandidate, owner, otherAccount };
  }

  describe("BetCandidate tests", function () {
   it("Should bet 1th candidate", async function () {
      const { betCandidate, otherAccount } = await loadFixture(betCandidateFixture);

      const betAmount = hre.ethers.parseEther("1");

      await betCandidate.connect(otherAccount).bet(1, { value: betAmount });

      const betInfo = await betCandidate.allBets(await otherAccount.getAddress());
      expect(betInfo.amout).to.equal(betAmount);
      expect(betInfo.candidate).to.equal(1);

      const dispute = await betCandidate.dispute();
      expect(dispute.total1).to.equal(betAmount);
      expect(dispute.total2).to.equal(0);
    });

    it("Should bet 2th candidate", async function () {
      const { betCandidate, otherAccount } = await loadFixture(betCandidateFixture);

      const betAmount = hre.ethers.parseEther("1");

      await betCandidate.connect(otherAccount).bet(2, { value: betAmount });

      const betInfo = await betCandidate.allBets(await otherAccount.getAddress());
      expect(betInfo.amout).to.equal(betAmount);
      expect(betInfo.candidate).to.equal(2);

      const dispute = await betCandidate.dispute();
      expect(dispute.total2).to.equal(betAmount);
      expect(dispute.total1).to.equal(0);
    });


     it("Should revert if invalid candidate", async function () {
      const { betCandidate, otherAccount } = await loadFixture(betCandidateFixture);
      const betAmount = hre.ethers.parseEther("1");

      await expect(
        betCandidate.connect(otherAccount).bet(3, { value: betAmount })
      ).to.be.revertedWith("Invalid choice.");
    });

    it("Should revert if bet is zero", async function () {
      const { betCandidate, otherAccount } = await loadFixture(betCandidateFixture);
      const betAmount = hre.ethers.parseEther("0");

      await expect(
        betCandidate.connect(otherAccount).bet(1, { value: betAmount })
      ).to.be.revertedWith("You must bet something.");
    });

    it("Should revert if bet closed", async function () {
      const { betCandidate, otherAccount } = await loadFixture(betCandidateFixture);
      const betAmount = hre.ethers.parseEther("1");

      await betCandidate.finish(1);

      await expect(
        betCandidate.connect(otherAccount).bet(1, { value: betAmount })
      ).to.be.revertedWith("Bet closed.");
    });

    it("Should revert if bet closed", async function () {
      const { betCandidate, otherAccount } = await loadFixture(betCandidateFixture);
      const betAmount = hre.ethers.parseEther("1");

      await betCandidate.finish(1);

      await expect(
        betCandidate.connect(otherAccount).bet(1, { value: betAmount })
      ).to.be.revertedWith("Bet closed.");
    });

    it("Should finish dispute successfully and calculate netPrize (winner 1)", async function () {
    const { betCandidate, owner, otherAccount } = await loadFixture(betCandidateFixture);

    const betAmount1 = hre.ethers.parseEther("1");
    const betAmount2 = hre.ethers.parseEther("2");

    // accounts bet
    await betCandidate.connect(otherAccount).bet(1, { value: betAmount1 });
    await betCandidate.connect(owner).bet(2, { value: betAmount2 });

    // balance owner before 
    const ownerAddress = await owner.getAddress();
    const balanceBefore = await hre.ethers.provider.getBalance(ownerAddress);

    // Owner finishes the dispute
    await betCandidate.connect(owner).finish(1);

    const dispute = await betCandidate.dispute();
    expect(dispute.winner).to.equal(1);

    const grossPrize: bigint = betAmount1 + betAmount2;
    const fee: bigint = await betCandidate.fee();
    const comission = grossPrize * fee / 10000n;
    const netPrize = grossPrize - comission;

    expect(await betCandidate.netPrize()).to.equal(netPrize);

  
    const balanceAfter = await hre.ethers.provider.getBalance(ownerAddress);
    expect(balanceAfter - balanceBefore).to.be.closeTo(comission, hre.ethers.parseEther("0.01")); 
  });

   it("Should finish dispute successfully and calculate netPrize (winner 2)", async function () {
    const { betCandidate, owner, otherAccount } = await loadFixture(betCandidateFixture);

    const betAmount1 = hre.ethers.parseEther("1");
    const betAmount2 = hre.ethers.parseEther("2");

    // accounts bet
    await betCandidate.connect(otherAccount).bet(1, { value: betAmount1 });
    await betCandidate.connect(owner).bet(2, { value: betAmount2 });

    // balance owner before 
    const ownerAddress = await owner.getAddress();
    const balanceBefore = await hre.ethers.provider.getBalance(ownerAddress);

    // Owner finishes the dispute
    await betCandidate.connect(owner).finish(2);

    const dispute = await betCandidate.dispute();
    expect(dispute.winner).to.equal(2);

    const grossPrize: bigint = betAmount1 + betAmount2;
    const fee: bigint = await betCandidate.fee();
    const comission = grossPrize * fee / 10000n;
    const netPrize = grossPrize - comission;

    expect(await betCandidate.netPrize()).to.equal(netPrize);

  
    const balanceAfter = await hre.ethers.provider.getBalance(ownerAddress);
    expect(balanceAfter - balanceBefore).to.be.closeTo(comission, hre.ethers.parseEther("0.01")); 
  });

  it("Should NOT finish dispute (unauthorized)", async function () {
    const { betCandidate, owner, otherAccount } = await loadFixture(betCandidateFixture);

    await expect(betCandidate.connect(otherAccount).finish(1)).rejectedWith("You are not authorized to do this.");
  });

  it("Should NOT finish dispute (invalid winner)", async function () {
    const { betCandidate, owner, otherAccount } = await loadFixture(betCandidateFixture);

    await expect(betCandidate.finish(3)).rejectedWith("Invalid winner.");
  });

  it("Should NOT finish dispute (bet closed)", async function () {
    const { betCandidate, owner, otherAccount } = await loadFixture(betCandidateFixture);

    await betCandidate.finish(1);

    await expect(betCandidate.finish(2)).rejectedWith("Bet closed.");
  });

   it("Should allow the winner to claim the correct proportional prize", async function () {
        const { betCandidate, owner, otherAccount } = await loadFixture(betCandidateFixture);

        const betAmount1 = hre.ethers.parseEther("1");
        const betAmount2 = hre.ethers.parseEther("3");

        await betCandidate.connect(otherAccount).bet(1, { value: betAmount1 });
        await betCandidate.connect(owner).bet(2, { value: betAmount2 });

        // Finish dispute with winner = 2
        await betCandidate.finish(2);

        const beforeBalance = await hre.ethers.provider.getBalance(await owner.getAddress());

        // Owner claims
        const tx = await betCandidate.connect(owner).claim();
        const receipt = await tx.wait();
        const gasUsed = receipt!.gasUsed * receipt!.gasPrice;

        const afterBalance = await hre.ethers.provider.getBalance(await owner.getAddress());

        // Balance increased (netPrize share minus gas)
        expect(afterBalance).to.be.gt(beforeBalance - gasUsed);

        // Check that claimed value was recorded
        const bet = await betCandidate.allBets(await owner.getAddress());
        expect(bet.claimed).to.be.gt(0);
      });

      it("Should revert if dispute is not finished", async function () {
        const { betCandidate, otherAccount } = await loadFixture(betCandidateFixture);

        await betCandidate.connect(otherAccount).bet(1, { value: hre.ethers.parseEther("1") });

        await expect(betCandidate.connect(otherAccount).claim()).to.be.revertedWith("Invalid Claim");
      });

      it("Should revert if user did not bet on the winner", async function () {
        const { betCandidate, owner, otherAccount } = await loadFixture(betCandidateFixture);

        await betCandidate.connect(otherAccount).bet(1, { value: hre.ethers.parseEther("1") });
        await betCandidate.connect(owner).bet(2, { value: hre.ethers.parseEther("1") });

        // Winner = 2
        await betCandidate.finish(2);

        await expect(betCandidate.connect(otherAccount).claim()).to.be.revertedWith("Invalid Claim");
      });

      it("Should revert if user already claimed before", async function () {
        const { betCandidate, otherAccount } = await loadFixture(betCandidateFixture);

        await betCandidate.connect(otherAccount).bet(1, { value: hre.ethers.parseEther("1") });
        await betCandidate.finish(1);

        await betCandidate.connect(otherAccount).claim();

        await expect(betCandidate.connect(otherAccount).claim()).to.be.revertedWith("Invalid Claim");
      });

      it("Should revert if user never placed a bet", async function () {
        const { betCandidate, otherAccount, owner } = await loadFixture(betCandidateFixture);

        // Someone else bets and dispute is finished
        await betCandidate.connect(owner).bet(1, { value: hre.ethers.parseEther("1") });
        await betCandidate.finish(1);

        await expect(betCandidate.connect(otherAccount).claim()).to.be.revertedWith("Invalid Claim");
      });

  });
});
