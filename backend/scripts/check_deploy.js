const hre = require("hardhat");
const { CONTRACT_ADDRESS } = require("../../frontend/src/config.js");

async function main() {
    console.log("Checking address:", CONTRACT_ADDRESS);
    const code = await hre.ethers.provider.getCode(CONTRACT_ADDRESS);
    if (code === "0x") {
        console.log("❌ NO CODE founded at this address! The contract is NOT deployed.");
        console.log("Solution: Run 'npx hardhat run scripts/deploy.js --network localhost'");
    } else {
        console.log("✅ Contract code found! Deployment is good.");
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
