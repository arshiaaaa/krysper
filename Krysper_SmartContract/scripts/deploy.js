const { ethers } = require("hardhat");

const main = async () => {
  const contract = await ethers.deployContract("Transactions");
  await contract.waitForDeployment();

  console.log("Transactions address:", await contract.getAddress());
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
