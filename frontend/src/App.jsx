import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import AdminDashboard from "./components/AdminDashboard";
import InstitutionDashboard from "./components/InstitutionDashboard";
import StudentDashboard from "./components/StudentDashboard";
import EmployerDashboard from "./components/EmployerDashboard";
import { getProvider, requestAccount, getContract } from "./utils/ethereum";

function App() {
  const [account, setAccount] = useState(null);
  const [role, setRole] = useState("guest"); // guest, admin, institution, student
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);

  const connectWallet = async () => {
    const acc = await requestAccount();
    if (acc) {
      setAccount(acc);
      await checkRole(acc);
    }
  };

  const checkRole = async (acc) => {
    try {
      const provider = getProvider();
      const signer = await provider.getSigner();
      const contractInstance = await getContract(signer);
      setContract(contractInstance);

      // Check Owner
      const owner = await contractInstance.owner();
      if (owner.toLowerCase() === acc.toLowerCase()) {
        setRole("admin");
        setLoading(false);
        return;
      }

      // Check Institution
      const isInst = await contractInstance.isInstitution(acc);
      if (isInst) {
        setRole("institution");
        setLoading(false);
        return;
      }

      // Default to student, but allowing manual switch to Employer in UI
      setRole("student");
    } catch (error) {
      console.error("Error checking role:", error);
      setRole("guest");
    } finally {
      setLoading(false);
    }
  };

  // Helper to manually toggle view for demo purposes
  const toggleView = (newRole) => {
    setRole(newRole);
  }

  useEffect(() => {
    const init = async () => {
      const provider = getProvider();
      if (provider) {
        const accounts = await provider.listAccounts();
        if (accounts.length > 0) {
          const acc = accounts[0].address;
          setAccount(acc);
          await checkRole(acc);
        } else {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    init();

    // Listen for account changes
    const handleAccountsChanged = async (accounts) => {
      if (accounts.length > 0) {
        const acc = accounts[0];
        setAccount(acc);
        setLoading(true);
        await checkRole(acc);
      } else {
        setAccount(null);
        setRole("guest");
      }
    };

    // Listen for chain changes
    const handleChainChanged = () => {
      window.location.reload();
    };

    const ethereum = window.ethereum;
    if (ethereum) {
      ethereum.on('accountsChanged', handleAccountsChanged);
      ethereum.on('chainChanged', handleChainChanged);
    }

    return () => {
      if (ethereum) {
        ethereum.removeListener('accountsChanged', handleAccountsChanged);
        ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans">
      <Navbar account={account} connectWallet={connectWallet} role={role} />
      <main className="container mx-auto p-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : !account ? (
          <div className="text-center mt-20">
            <h2 className="text-4xl font-bold mb-4">Welcome to EduCredNexus</h2>
            <p className="text-xl text-slate-400">Decentralized Academic Credential Verification</p>
            <p className="mt-4 text-slate-500">Please connect your wallet to access your dashboard.</p>
          </div>
        ) : (
          <>
            {role === "admin" && <AdminDashboard contract={contract} />}
            {role === "institution" && <InstitutionDashboard contract={contract} account={account} />}
            {role === "student" && <StudentDashboard contract={contract} account={account} />}
            {role === "employer" && <EmployerDashboard contract={contract} />}

            {/* Demo Role Switcher */}
            {account && (
              <div className="fixed bottom-4 right-4 bg-slate-800 p-2 rounded-full border border-slate-700 shadow-xl opacity-80 hover:opacity-100 transition-opacity flex gap-2">
                <button onClick={() => toggleView("student")} className={`px-3 py-1 rounded-full text-xs font-bold ${role === 'student' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>Student</button>
                <button onClick={() => toggleView("employer")} className={`px-3 py-1 rounded-full text-xs font-bold ${role === 'employer' ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'}`}>Employer</button>
              </div>
            )}

            {role === "guest" && (
              <div className="text-center mt-20 text-red-500">
                <h2 className="text-3xl font-bold mb-4">Connection Error</h2>
                <p className="text-xl text-slate-400">Unable to connect to the smart contract.</p>
                <p className="mt-4 text-slate-500">
                  1. Ensure the local Hardhat node is running.<br />
                  2. Ensure the contract is deployed.
                </p>
                <button
                  onClick={async () => {
                    const { switchNetwork } = await import("./utils/ethereum");
                    await switchNetwork();
                    window.location.reload();
                  }}
                  className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full transition-all duration-300 shadow-md"
                >
                  Auto-Switch to Localhost Network
                </button>
                <div className="mt-8 p-4 bg-slate-800 rounded max-w-xl mx-auto text-left">
                  <p className="text-white font-bold mb-2">Manual Setup (if button fails):</p>
                  <ul className="list-disc list-inside text-slate-300 text-sm">
                    <li>Network Name: <b>Localhost 8545</b></li>
                    <li>RPC URL: <b>http://127.0.0.1:8545</b></li>
                    <li>Chain ID: <b>31337</b></li>
                    <li>Currency Asset: <b>ETH</b></li>
                  </ul>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
