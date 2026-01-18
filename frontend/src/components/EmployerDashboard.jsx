import React, { useState } from "react";

const EmployerDashboard = ({ contract }) => {
    const [credentialId, setCredentialId] = useState("");
    const [verificationResult, setVerificationResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleVerify = async (e) => {
        e.preventDefault();
        if (!contract || !credentialId) return;

        setLoading(true);
        setVerificationResult(null);
        setError("");

        try {
            const cred = await contract.getCredential(credentialId);

            // Check if credential exists (id > 0)
            if (cred.id.toString() === "0") {
                setError("Credential ID not found.");
            } else {
                setVerificationResult({
                    id: cred.id.toString(),
                    student: cred.student,
                    issuer: cred.issuer,
                    ipfsHash: cred.ipfsHash,
                    timestamp: new Date(Number(cred.timestamp) * 1000).toLocaleString(),
                    // Verify status simulated based on on-chain data existence
                    isValid: true
                });
            }
        } catch (err) {
            console.error(err);
            setError("Verification failed. Please check the ID.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-orange-400">Employer Portal</h2>
                        <p className="text-slate-400 mt-2">Verify academic credentials directly from the blockchain.</p>
                    </div>
                    <div className="bg-orange-900/20 p-3 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>
                </div>

                <form onSubmit={handleVerify} className="flex gap-4 mb-8">
                    <input
                        type="text"
                        value={credentialId}
                        onChange={(e) => setCredentialId(e.target.value)}
                        className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-6 py-3 text-white focus:outline-none focus:border-orange-500 text-lg transition-colors"
                        placeholder="Enter Credential ID to Verify"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-lg font-bold text-lg transition-all shadow-lg hover:shadow-orange-500/20 disabled:opacity-50"
                    >
                        {loading ? "Verifying..." : "Verify Authentic"}
                    </button>
                </form>

                {error && (
                    <div className="bg-red-900/20 border border-red-900/50 text-red-200 p-4 rounded-lg flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        {error}
                    </div>
                )}

                {verificationResult && (
                    <div className="bg-slate-800/50 rounded-xl p-6 border border-green-500/30 animate-fade-in relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                            BLOCKCHAIN VERIFIED
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Credential Details</h4>
                                <div className="space-y-3">
                                    <div>
                                        <span className="text-slate-500 text-sm">ID:</span>
                                        <p className="text-white font-mono text-lg font-bold">#{verificationResult.id}</p>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 text-sm">Issued Date:</span>
                                        <p className="text-white">{verificationResult.timestamp}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Participants</h4>
                                <div className="space-y-3">
                                    <div>
                                        <span className="text-slate-500 text-sm">Issued To (Student):</span>
                                        <p className="text-white font-mono text-sm break-all">{verificationResult.student}</p>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 text-sm">Issued By:</span>
                                        <p className="text-white font-mono text-sm break-all">{verificationResult.issuer}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-slate-700">
                            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Digital Asset</h4>
                            <div className="flex items-center gap-2">
                                <span className="text-blue-400 font-mono text-sm truncate">{verificationResult.ipfsHash}</span>
                                <button
                                    onClick={() => window.open(`https://ipfs.io/ipfs/${verificationResult.ipfsHash}`, '_blank')}
                                    className="text-xs bg-slate-700 hover:bg-slate-600 text-white px-2 py-1 rounded transition-colors"
                                >
                                    View Original
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EmployerDashboard;
