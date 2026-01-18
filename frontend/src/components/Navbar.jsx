import React from "react";

const Navbar = ({ account, connectWallet, role }) => {
    return (
        <nav className="bg-slate-900 text-white p-4 shadow-lg">
            <div className="container mx-auto flex justify-between items-center">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                    EduCredNexus
                </h1>
                <div className="flex items-center gap-4">
                    {role && (
                        <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${role === 'admin' ? 'bg-blue-900 text-blue-200' :
                                role === 'institution' ? 'bg-purple-900 text-purple-200' :
                                    'bg-green-900 text-green-200'
                            }`}>
                            {role}
                        </span>
                    )}
                    {account ? (
                        <span className="bg-slate-800 px-4 py-2 rounded-full border border-slate-700 text-sm font-mono">
                            {account.slice(0, 6)}...{account.slice(-4)}
                        </span>
                    ) : (
                        <button
                            onClick={connectWallet}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full transition-all duration-300 shadow-md hover:shadow-blue-500/30"
                        >
                            Connect Wallet
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
