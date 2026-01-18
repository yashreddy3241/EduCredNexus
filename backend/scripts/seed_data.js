const hre = require("hardhat");

async function main() {
    const [deployer, student] = await hre.ethers.getSigners();

    // 1. Get the deployed contract
    // We assume it's already deployed. We need the address.
    // In a real script we might read the address from config, but for now we'll fetch the latest deployment.
    // Actually simpler: Hardhat remembers deployments if using ignition, but here we aren't.
    // We will assume the user has pasted the address or we just re-grab the contract factory to attach to the known address?
    // Better: Read from the config file we just created!

    const fs = require('fs');
    const path = require('path');
    const configPath = path.join(__dirname, "../../frontend/src/config.js");
    const configContent = fs.readFileSync(configPath, "utf8");

    // Extract address using regex
    const match = configContent.match(/CONTRACT_ADDRESS = "(0x[a-fA-F0-9]{40})"/);
    if (!match) {
        console.error("❌ Could not find contract address in frontend/src/config.js");
        process.exit(1);
    }
    const contractAddress = match[1];

    console.log(`🌱 Seeding data to contract at: ${contractAddress}`);

    const EduCredNexus = await hre.ethers.getContractFactory("EduCredNexus");
    const contract = EduCredNexus.attach(contractAddress);

    // 2. Mint 3 Demo Credentials
    const demoCredentials = [
        { hash: "QmDemo1Hash123456789", name: "Intro to Blockchain" },
        { hash: "QmDemo2Hash987654321", name: "Advanced React Patterns" },
        { hash: "QmDemo3HashABCDEF123", name: "Solidity Security Expert" }
    ];

    console.log(`\n🎓 Issuing ${demoCredentials.length} credentials to ${deployer.address}...`);

    for (const cred of demoCredentials) {
        // We use 'deployer' as both Institution and Student for simplicity in this admin seed script
        // Or we can issue to Account #0 if that is the 'student'
        const tx = await contract.issueCredential(deployer.address, cred.hash);
        await tx.wait();
        console.log(`   ✅ Issued: ${cred.name}`);
    }

    console.log("\n✨ Success! 3 Credentials have been added.");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
