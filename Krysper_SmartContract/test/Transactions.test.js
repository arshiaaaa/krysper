const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Transactions", () => {
  let contract;
  let sender;
  let receiver;

  beforeEach(async () => {
    [sender, receiver] = await ethers.getSigners();
    contract = await ethers.deployContract("Transactions");
  });

  const send = (value, message = "hi", keyword = "cat", to = receiver.address) =>
    contract.addToBlockchain(to, message, keyword, { value });

  it("moves the ETH and records it", async () => {
    await expect(send(100n)).to.changeEtherBalances([sender, receiver], [-100n, 100n]);

    const [latest] = await contract.getLatestTransactions(10);
    expect(latest.amount).to.equal(100n);
    expect(latest.sender).to.equal(sender.address);
  });

  it("rejects empty, oversized and zero-address sends", async () => {
    await expect(send(0n)).to.be.revertedWith("Amount must be above zero");
    await expect(send(1n, "a".repeat(281))).to.be.revertedWith("Message too long");
    await expect(send(1n, "hi", "a".repeat(51))).to.be.revertedWith("Keyword too long");
    await expect(send(1n, "hi", "cat", ethers.ZeroAddress)).to.be.revertedWith("Invalid receiver");
  });

  it("records nothing if the transfer fails", async () => {
    // The contract has no receive function, so it cannot accept ETH.
    await expect(send(1n, "hi", "cat", await contract.getAddress())).to.be.revertedWith("Transfer failed");
    expect(await contract.getTransactionCount()).to.equal(0n);
  });

  it("returns newest first and respects the limit", async () => {
    await send(1n, "first");
    await send(2n, "second");
    await send(3n, "third");

    const page = await contract.getLatestTransactions(2);
    expect(page.map((t) => t.message)).to.deep.equal(["third", "second"]);
  });
});
