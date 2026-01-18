const { expect } = require("chai");
const hre = require("hardhat");

describe("EduCredNexus", function () {
    let eduCredNexus;
    let owner, institution, student, otherAccount;

    beforeEach(async function () {
        [owner, institution, student, otherAccount] = await hre.ethers.getSigners();
        const EduCredNexus = await hre.ethers.getContractFactory("EduCredNexus");
        eduCredNexus = await EduCredNexus.deploy();
        // In ethers v6 deployment is async and we wait for it? 
        // deploy() returns a Contract, but we might need waitForDeployment()
        await eduCredNexus.waitForDeployment();
    });

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            expect(await eduCredNexus.owner()).to.equal(owner.address);
        });
    });

    describe("Institution Registration", function () {
        it("Should allow owner to register an institution", async function () {
            await eduCredNexus.registerInstitution(institution.address, "University of Webb");
            const inst = await eduCredNexus.institutions(institution.address);
            expect(inst.isRegistered).to.be.true;
            expect(inst.name).to.equal("University of Webb");
        });

        it("Should fail if non-owner tries to register", async function () {
            let failed = false;
            try {
                await eduCredNexus.connect(otherAccount).registerInstitution(institution.address, "Fake Uni");
            } catch (error) {
                failed = true;
                // expect(error.message).to.include("OwnableUnauthorizedAccount");
            }
            expect(failed).to.be.true;
        });

        it("Should fail if institution already registered", async function () {
            await eduCredNexus.registerInstitution(institution.address, "Uni 1");
            let failed = false;
            try {
                await eduCredNexus.registerInstitution(institution.address, "Uni 2");
            } catch (error) {
                failed = true;
                // expect(error.message).to.include("Institution already registered");
            }
            expect(failed).to.be.true;
        });
    });

    describe("Credential Issuance", function () {
        beforeEach(async function () {
            await eduCredNexus.registerInstitution(institution.address, "University of Webb");
        });

        it("Should allow registered institution to issue credential", async function () {
            const ipfsHash = "QmTestHash123";
            const tx = await eduCredNexus.connect(institution).issueCredential(student.address, ipfsHash);
            await tx.wait();

            // Check state
            const cred = await eduCredNexus.getCredential(1);
            expect(cred.student).to.equal(student.address);
            expect(cred.issuer).to.equal(institution.address);
            expect(cred.ipfsHash).to.equal(ipfsHash);
        });

        it("Should fail if non-institution tries to issue", async function () {
            const ipfsHash = "QmTestHash123";
            let failed = false;
            try {
                await eduCredNexus.connect(otherAccount).issueCredential(student.address, ipfsHash);
            } catch (error) {
                failed = true;
            }
            expect(failed).to.be.true;
        });
    });

    describe("View Functions", function () {
        beforeEach(async function () {
            await eduCredNexus.registerInstitution(institution.address, "Univ");
            await eduCredNexus.connect(institution).issueCredential(student.address, "Hash1");
            await eduCredNexus.connect(institution).issueCredential(student.address, "Hash2");
        });

        it("Should return correct student credentials", async function () {
            const creds = await eduCredNexus.getStudentCredentials(student.address);
            expect(creds.length).to.equal(2);
            expect(creds[0]).to.equal(1n);
            expect(creds[1]).to.equal(2n);
        });
    });
});
