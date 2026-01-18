
const hre = require("hardhat");

async function main() {
    const [deployer, ...others] = await hre.ethers.getSigners();
    console.log("Deployer/Owner:", deployer.address);

    const fs = require('fs');
    const path = require('path');
    const configPath = path.join(__dirname, "../../frontend/src/config.js");
    const configContent = fs.readFileSync(configPath, "utf8");
    const match = configContent.match(/CONTRACT_ADDRESS = "(0x[a-fA-F0-9]{40})"/);
    if (!match) throw new Error("Could not find contract address in config");
    const contractAddress = match[1];

    console.log("Using Contract Address:", contractAddress);

    const EduCredNexus = await hre.ethers.getContractFactory("EduCredNexus");
    const contract = EduCredNexus.attach(contractAddress);

    // Grant "Institution" status to the first 10 accounts + Deployer
    // Using custom registerInstitution function

    const targetAccounts = [deployer, ...others.slice(0, 10)];

    for (let i = 0; i < targetAccounts.length; i++) {
        const acc = targetAccounts[i];
        // Check if already registered
        const isInst = await contract.isInstitution(acc.address);

        if (!isInst) {
            console.log(`Registering Institution: ${acc.address}`);
            try {
                const tx = await contract.registerInstitution(acc.address, `Demo University ${i + 1}`);
                await tx.wait();
                console.log("Registered.");
            } catch (e) {
                console.error(`Failed to register ${acc.address}:`, e.message);
            }
        } else {
            console.log(`Skipping ${acc.address}, already registered.`);
        }
    }

    console.log("All accounts registered as Institutions! You can now Issue Credentials.");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
