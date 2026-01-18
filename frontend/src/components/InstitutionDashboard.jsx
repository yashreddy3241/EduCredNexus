import React, { useState } from "react";

const InstitutionDashboard = ({ contract, account }) => {
    const [student, setStudent] = useState("");
    const [ipfsHash, setIpfsHash] = useState("");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState("");

    const handleIssue = async (e) => {
        e.preventDefault();
        if (!contract) return;
        setLoading(true);
        setStatus("");

        try {
            const tx = await contract.issueCredential(student, ipfsHash);
            setStatus("Transaction sent: " + tx.hash);
            await tx.wait();
            setStatus("Credential issued successfully!");
            setStudent("");
            setIpfsHash("");
        } catch (error) {
            console.error(error);
            setStatus("Error: " + (error.reason || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-slate-900 p-8 rounded-xl shadow-2xl border border-slate-800">
            <h2 className="text-3xl font-bold mb-6 text-purple-400">Institution Dashboard</h2>
            <div className="mb-4 text-sm text-slate-500 font-mono">Issuer: {account}</div>

            <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4 text-white">Issue New Credential</h3>
                <form onSubmit={handleIssue} className="space-y-4">
                    <div>
                        <label className="block text-slate-400 mb-1">Student Address</label>
                        <input
                            type="text"
                            value={student}
                            onChange={(e) => setStudent(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                            placeholder="0x..."
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-slate-400 mb-1">IPFS Hash (CID)</label>
                        <input
                            type="text"
                            value={ipfsHash}
                            onChange={(e) => setIpfsHash(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                            placeholder="Qm..."
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-3 rounded font-semibold transition-colors ${loading
                                ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                                : "bg-purple-600 hover:bg-purple-700 text-white"
                            }`}
                    >
                        {loading ? "Issuing..." : "Issue Credential"}
                    </button>
                </form>
                {status && (
                    <div className={`mt-4 p-3 rounded ${status.startsWith("Error") ? "bg-red-900/50 text-red-200" : "bg-green-900/50 text-green-200"}`}>
                        {status}
                    </div>
                )}
            </div>
        </div>
    );
};

export default InstitutionDashboard;
