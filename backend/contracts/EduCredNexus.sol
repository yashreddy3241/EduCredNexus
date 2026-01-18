// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";

contract EduCredNexus is Ownable {
    // Structures
    struct Institution {
        string name;
        bool isRegistered;
    }

    struct Credential {
        uint256 id;
        address student;
        address issuer;
        string ipfsHash;
        uint256 timestamp;
    }

    // State Variables
    mapping(address => Institution) public institutions;
    mapping(uint256 => Credential) public credentials;
    // Mapping from student address to list of credential IDs
    mapping(address => uint256[]) public studentCredentials;
    
    uint256 private _credentialIds;

    // Events
    event InstitutionRegistered(address indexed institutionAddress, string name);
    event CredentialIssued(uint256 indexed credentialId, address indexed student, address indexed issuer, string ipfsHash);

    // Modifiers
    modifier onlyRegisteredInstitution() {
        require(institutions[msg.sender].isRegistered, "Caller is not a registered institution");
        _;
    }

    constructor() Ownable(msg.sender) {}

    // Admin Functions
    function registerInstitution(address _institution, string memory _name) external onlyOwner {
        require(!institutions[_institution].isRegistered, "Institution already registered");
        institutions[_institution] = Institution(_name, true);
        emit InstitutionRegistered(_institution, _name);
    }

    // Institution Functions
    function issueCredential(address _student, string memory _ipfsHash) external onlyRegisteredInstitution {
        require(_student != address(0), "Invalid student address");
        require(bytes(_ipfsHash).length > 0, "Invalid IPFS hash");

        _credentialIds++;
        uint256 newCredentialId = _credentialIds;

        credentials[newCredentialId] = Credential({
            id: newCredentialId,
            student: _student,
            issuer: msg.sender,
            ipfsHash: _ipfsHash,
            timestamp: block.timestamp
        });

        studentCredentials[_student].push(newCredentialId);

        emit CredentialIssued(newCredentialId, _student, msg.sender, _ipfsHash);
    }

    // View Functions
    function getCredential(uint256 _credentialId) external view returns (Credential memory) {
        require(credentials[_credentialId].id != 0, "Credential does not exist");
        return credentials[_credentialId];
    }

    function getStudentCredentials(address _student) external view returns (uint256[] memory) {
        return studentCredentials[_student];
    }
    
    function isInstitution(address _address) external view returns (bool) {
        return institutions[_address].isRegistered;
    }
}
