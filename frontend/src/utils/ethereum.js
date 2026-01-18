import { ethers } from "ethers";
import EduCredNexus from "../EduCredNexus.json";
import { CONTRACT_ADDRESS } from "../config";

export const getEthereumObject = () => window.ethereum;

export const requestAccount = async () => {
    const ethereum = getEthereumObject();
    if (!ethereum) {
        alert("Please install MetaMask!");
        return null;
    }
    const accounts = await ethereum.request({ method: "eth_requestAccounts" });
    return accounts[0];
};

export const getContract = async (signer) => {
    return new ethers.Contract(CONTRACT_ADDRESS, EduCredNexus.abi, signer);
};

export const getProvider = () => {
    const ethereum = getEthereumObject();
    if (!ethereum) return null;
    return new ethers.BrowserProvider(ethereum);
};

export const switchNetwork = async () => {
    const ethereum = getEthereumObject();
    if (!ethereum) return;

    try {
        await ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x7A69" }], // 31337 in hex
        });
    } catch (switchError) {
        // This error code means that the chain has not been added to MetaMask.
        if (switchError.code === 4902) {
            try {
                await ethereum.request({
                    method: "wallet_addEthereumChain",
                    params: [
                        {
                            chainId: "0x7A69",
                            chainName: "Localhost 8545",
                            rpcUrls: ["http://127.0.0.1:8545"],
                            nativeCurrency: {
                                name: "ETH",
                                symbol: "ETH",
                                decimals: 18,
                            },
                        },
                    ],
                });
            } catch (addError) {
                console.error(addError);
            }
        }
    }
};
