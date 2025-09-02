// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

// Uncomment this line to use console.log
// import "hardhat/console.sol";

struct Dispute{
    string candidate1;
    string candidate2;
    string img1;
    string img2;
    uint total1;
    uint total2;
    uint winner;
}


struct Bet{
    uint amout;
    uint candidate;
    uint timestamp;
    uint claimed;
}
contract BetCandidate{

    Dispute public dispute;

    mapping(address => Bet) public allBets;

    address owner;
    uint public fee = 1000;//percent
    uint public netPrize;

    constructor(){

        owner = msg.sender;

        dispute = Dispute({
            candidate1: "Candidate 1",
            candidate2: "Candidate 2",
            img1: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1MWm4Uc-yhWB5bkRg8r_Vy6ueABFtDb_qSA&s",
            img2: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHojMGX9ApSG1w-W9k7k32Ahs_UklZ_DSZfw&s",
            total1:0,
            total2:0,
            winner:0
        });
    }

     function bet(uint candidate) external payable {
            require(candidate == 1 || candidate == 2, "Invalid choice.");
            require(msg.value > 0, "You must bet something.");
            require(dispute.winner == 0, "Bet closed.");

            Bet memory newBet;
            newBet.amout = msg.value;
            newBet.candidate = candidate;
            newBet.timestamp = block.timestamp;

            allBets[msg.sender] = newBet;

            if(candidate == 1){
                dispute.total1 += msg.value;
            } else{
                dispute.total2 += msg.value;
            }

        }

        function finish(uint winner) external{
            require(msg.sender == owner, "You are not authorized to do this.");
            require(winner == 1 || winner == 2, "Invalid winner.");
            require(dispute.winner == 0, "Bet closed.");

            dispute.winner = winner;

            uint groosPrize = dispute.total1 + dispute.total2;
            uint comission = (groosPrize*fee) / 1e4;
            netPrize = groosPrize - comission;

            payable(owner).transfer(comission);

        }

        function claim() external {
            Bet memory userBet = allBets[msg.sender];
            require(dispute.winner >0 && dispute.winner == userBet.candidate && userBet.claimed == 0, "Invalid Claim");

            uint winnerAmount = dispute.winner == 1? dispute.total1 : dispute.total2;
            uint ratio = (userBet.amout* 1e4) / winnerAmount;
            uint individualPrize = netPrize * ratio / 1e4;

            allBets[msg.sender].claimed = individualPrize;
            payable(msg.sender).transfer(individualPrize);
        }

}

