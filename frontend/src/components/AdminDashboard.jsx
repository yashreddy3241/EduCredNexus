import React, { useState } from "react";

const AdminDashboard = ({ contract }) => {
    const [address, setAddress] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState("");

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!contract) return;
        setLoading(true);
        setStatus("");

        try {
            const tx = await contract.registerInstitution(address, name);
            setStatus("Transaction sent: " + tx.hash);
            await tx.wait();
            setStatus("Institution registered successfully!");
            setAddress("");
            setName("");
        } catch (error) {
            console.error(error);
            setStatus("Error: " + (error.reason || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-slate-900 p-8 rounded-xl shadow-2xl border border-slate-800">
            <h2 className="text-3xl font-bold mb-6 text-blue-400">Admin Dashboard</h2>
            <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4 text-white">Register Institution</h3>
                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-slate-400 mb-1">Institution Address</label>
                        <input
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                            placeholder="0x..."
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-slate-400 mb-1">Institution Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                            placeholder="University of ..."
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-3 rounded font-semibold transition-colors ${loading
                                ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                                : "bg-blue-600 hover:bg-blue-700 text-white"
                            }`}
                    >
                        {loading ? "Registering..." : "Register Institution"}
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

export default AdminDashboard;
