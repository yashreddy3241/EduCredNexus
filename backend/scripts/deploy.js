const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();

    console.log("Deploying contracts with the account:", deployer.address);

    const EduCredNexus = await hre.ethers.getContractFactory("EduCredNexus");
    const eduCredNexus = await EduCredNexus.deploy();
    await eduCredNexus.waitForDeployment();

    const address = await eduCredNexus.getAddress();
    console.log("EduCredNexus deployed to:", address);

    // Save to Frontend Config
    const fs = require("fs");
    const path = require("path");
    const configPath = path.join(__dirname, "../../frontend/src/config.js");

    const configContent = `export const CONTRACT_ADDRESS = "${address}";\n`;

    fs.writeFileSync(configPath, configContent);
    console.log("Frontend config updated:", configPath);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
