// This setup uses Hardhat Ignition to manage smart contract deployments.
// Learn more about it at https://hardhat.org/ignition

import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const BetCandidate = buildModule("BetCandidate", (m) => {
  
  const betCandidate = m.contract("BetCandidate");

  return { betCandidate };
});

export default BetCandidate;
