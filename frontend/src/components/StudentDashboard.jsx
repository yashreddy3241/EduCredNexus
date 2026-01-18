import React, { useState, useEffect } from "react";
import { analyzeResume, getJobRecommendations } from "../services/aiService";
import InterviewCoach from "./InterviewCoach";

const StudentDashboard = ({ contract, account }) => {
    const [activeTab, setActiveTab] = useState("credentials");
    const [credentialIds, setCredentialIds] = useState([]);
    const [loading, setLoading] = useState(true);

    // Verification State
    const [verifyId, setVerifyId] = useState("");
    const [verifiedData, setVerifiedData] = useState(null);
    const [verifyLoading, setVerifyLoading] = useState(false);

    // Request Credential State
    const [requestFile, setRequestFile] = useState(null);
    const [issuerName, setIssuerName] = useState("");
    const [studentName, setStudentName] = useState("");
    const [requestLoading, setRequestLoading] = useState(false);

    // Career State
    const [resumeFile, setResumeFile] = useState(null);
    const [desiredRole, setDesiredRole] = useState("");
    const [analyzing, setAnalyzing] = useState(false);
    const [careerProfile, setCareerProfile] = useState(null);
    const [jobMatches, setJobMatches] = useState([]);

    useEffect(() => {
        if (contract && account) {
            loadCredentials();
        }
    }, [contract, account]);

    const loadCredentials = async () => {
        try {
            const ids = await contract.getStudentCredentials(account);
            setCredentialIds(ids.map(id => id.toString()));
        } catch (error) {
            console.error("Error loading credentials:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        if (!contract || !verifyId) return;
        setVerifyLoading(true);
        setVerifiedData(null);
        try {
            const cred = await contract.getCredential(verifyId);
            if (cred.id.toString() === "0") {
                alert("Credential not found");
            } else {
                setVerifiedData({
                    id: cred.id.toString(),
                    student: cred.student,
                    issuer: cred.issuer,
                    ipfsHash: cred.ipfsHash,
                    timestamp: new Date(Number(cred.timestamp) * 1000).toLocaleString()
                });
            }
        } catch (error) {
            console.error("Verification failed:", error);
            alert("Error verifying credential");
        } finally {
            setVerifyLoading(false);
        }
    };

    const handleRequestCredential = async (e) => {
        e.preventDefault();
        if (!contract || !requestFile || !issuerName || !studentName) {
            alert("Please fill all fields and upload a certificate.");
            return;
        }

        setRequestLoading(true);
        try {
            // 1. Mock IPFS Upload
            // In a real app, we would use Pinata or similar here
            const fakeIpfsHash = "Qm" + Math.random().toString(36).substring(7);
            console.log("Uploaded to IPFS:", fakeIpfsHash);

            // 2. Call Contract (Requires Institution Role)
            // Note: If the currently connected wallet is NOT an institution, this will fail.
            // For the Demo, we assume the user might be testing as the Deployer (who is usually an Admin/Institution).
            // 2. Call Contract (Requires Institution Role)
            // Note: The smart contract only accepts (address _student, string _ipfsHash)
            // The studentName and issuerName would normally be inside the IPFS JSON metadata.
            const tx = await contract.issueCredential(
                account, // _student
                fakeIpfsHash // _ipfsHash
            );
            await tx.wait();

            alert("Credential Issued Successfully! Check 'My Credentials' tab.");
            loadCredentials(); // Refresh list
            setRequestFile(null);
            setIssuerName("");
            setStudentName("");
            setActiveTab("credentials");

        } catch (error) {
            console.error("Issuance Error Full Object:", error);

            // Extract meaningful error message
            let errMsg = error.message || "Unknown Error";
            if (error.reason) errMsg = error.reason;
            if (error.data && error.data.message) errMsg = error.data.message;

            if (errMsg.includes("Caller is not a registered institution")) {
                alert(`Error: Your account (${account.substring(0, 6)}...) is NOT registered as an Institution.\n\nPlease run the grant_demo_roles.js script again or switch to an account that is registered.`);
            } else {
                alert(`Failed to issue credential.\n\nReason: ${errMsg}`);
            }
        } finally {
            setRequestLoading(false);
        }
    };

    // Helper for file input
    const handleRequestFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setRequestFile(e.target.files[0]);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setResumeFile(e.target.files[0]);
        }
    };

    const handleAnalyze = async () => {
        if (!resumeFile || !desiredRole) return;
        setAnalyzing(true);
        setJobMatches([]);
        try {
            // 1. Analyze Resume with AI
            const result = await analyzeResume(resumeFile.name, desiredRole);
            setCareerProfile(result);

            // 2. Find Matched Jobs (Mock/Real)
            // Force refresh (true) to ensure user sees change when they click Analyze
            const jobs = await getJobRecommendations(result.skills, desiredRole, true);
            setJobMatches(jobs);

        } catch (e) {
            console.error(e);
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Tab Navigation */}
            <div className="flex gap-4 border-b border-slate-800 pb-4">
                <button
                    onClick={() => setActiveTab("credentials")}
                    className={`px-4 py-2 font-bold rounded transition-colors ${activeTab === 'credentials' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                    My Credentials
                </button>
                <button
                    onClick={() => setActiveTab("request")}
                    className={`px-4 py-2 font-bold rounded transition-colors ${activeTab === 'request' ? 'bg-green-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                    Request / Upload
                </button>
                <button
                    onClick={() => setActiveTab("career")}
                    className={`px-4 py-2 font-bold rounded transition-colors ${activeTab === 'career' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                    AI Career Assistant
                </button>
                <button
                    onClick={() => setActiveTab("interview")}
                    className={`px-4 py-2 font-bold rounded transition-colors ${activeTab === 'interview' ? 'bg-pink-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                    🎤 Interview Coach
                </button>
                <button
                    onClick={() => setActiveTab("employer")}
                    className={`px-4 py-2 font-bold rounded transition-colors border-l border-slate-700 ml-4 pl-6 ${activeTab === 'employer' ? 'text-orange-400' : 'text-slate-500 hover:text-orange-300'}`}
                >
                    👮‍♂️ Employer Portal
                </button>
            </div>

            {activeTab === "request" && (
                <div className="bg-slate-900 p-8 rounded-xl shadow-2xl border border-slate-800 animate-fade-in">
                    <h2 className="text-3xl font-bold mb-6 text-green-400">Upload Certificate Evidence</h2>
                    <p className="text-slate-400 mb-6">Upload your course completion certificate to have it verified and tokenized on the blockchain.</p>

                    <form onSubmit={async (e) => {
                        e.preventDefault();
                        if (!requestFile) return alert("Please select a file!");

                        try {
                            setRequestLoading(true);

                            // 1. Simulate IPFS Upload (Client-Side)
                            // In valid prod, this would go to Pinata/IPFS Node
                            const reader = new FileReader();
                            reader.onload = async (event) => {
                                const fileData = event.target.result;
                                const fakeIpfsHash = "Qm" + Math.random().toString(36).substr(2, 9) + "z" + Math.random().toString(36).substr(2, 9); // Mock Hash

                                // Store physically in LocalStorage to simulate the IPFS Network for this demo
                                try {
                                    localStorage.setItem(`ipfs_${fakeIpfsHash}`, JSON.stringify({
                                        name: requestFile.name,
                                        type: requestFile.type,
                                        data: fileData
                                    }));
                                } catch (storageErr) {
                                    console.warn("File too large for local demo storage, but flow will continue.");
                                }

                                // 2. Interact with Blockchain
                                const enrollmentTx = await contract.issueCredential(account, fakeIpfsHash);
                                await enrollmentTx.wait();

                                alert(`Credential Issued Successfully!\nID: ${fakeIpfsHash.substr(0, 6)}...\n\nYour file is now stored on the decentralized network (simulated).`);
                                setRequestFile(null);
                                setRequestLoading(false);
                                setActiveTab("credentials");
                            };
                            reader.readAsDataURL(requestFile);

                        } catch (err) {
                            console.error(err);
                            alert("Error: " + (err.reason || err.message));
                            setRequestLoading(false);
                        }
                    }} className="space-y-6 max-w-lg">
                        <div>
                            <label className="block text-sm font-bold text-slate-300 mb-2">Student Name (You)</label>
                            <input
                                type="text"
                                value={studentName}
                                onChange={(e) => setStudentName(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded px-4 py-2 text-white focus:outline-none focus:border-green-500"
                                placeholder="e.g. John Doe"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-300 mb-2">Degree / Issuer Name</label>
                            <input
                                type="text"
                                value={issuerName}
                                onChange={(e) => setIssuerName(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded px-4 py-2 text-white focus:outline-none focus:border-green-500"
                                placeholder="e.g. Massachusetts Institute of Technology"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-300 mb-2">Certificate Document (PDF/Image)</label>
                            <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-green-500 transition-colors bg-slate-800/50 cursor-pointer relative">
                                <input
                                    type="file"
                                    onChange={handleRequestFileChange}
                                    className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                                />
                                <div className="text-slate-400">
                                    {requestFile ? (
                                        <span className="text-green-400 font-bold">{requestFile.name}</span>
                                    ) : (
                                        <span>Click to Select File</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={requestLoading}
                            className="bg-green-600 hover:bg-green-700 text-white w-full py-3 rounded font-bold shadow-lg disabled:opacity-50 transition-all"
                        >
                            {requestLoading ? "Submitting to Blockchain..." : "Submit for Verification"}
                        </button>
                    </form>
                </div>
            )}

            {activeTab === "credentials" && (
                <div className="bg-slate-900 p-8 rounded-xl shadow-2xl border border-slate-800">
                    <h2 className="text-2xl font-bold mb-6 text-white">My Credentials</h2>
                    {loading ? (
                        <p className="text-slate-500">Loading...</p>
                    ) : credentialIds.length === 0 ? (
                        <p className="text-slate-500">No credentials found for this account.</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {credentialIds.map(id => (
                                <div key={id} className="bg-slate-800 p-4 rounded border border-slate-700 hover:border-blue-500 transition-colors cursor-pointer" onClick={() => {
                                    setVerifyId(id);
                                    setActiveTab("employer"); // Jump to verify tab
                                }}>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="text-2xl">🎓</div>
                                        <div>
                                            <div className="text-lg font-bold text-white">Credential #{id.toString()}</div>
                                            <div className="text-xs text-green-400">Verified on Blockchain</div>
                                        </div>
                                    </div>
                                    <div className="text-sm text-slate-400 mt-2">Click to share with Employer →</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === "employer" && (
                <div className="bg-slate-900 p-10 rounded-xl shadow-2xl border border-orange-900/50 animate-fade-in relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-500"></div>
                    <div className="flex items-center gap-4 mb-8">
                        <div className="bg-orange-500/20 p-3 rounded-full">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-white">Employer Verification Portal</h2>
                            <p className="text-slate-400">Verify candidate credentials directly from the blockchain.</p>
                        </div>
                    </div>

                    <form onSubmit={handleVerify} className="flex gap-4 mb-8 max-w-2xl bg-slate-800 p-2 rounded-lg border border-slate-700">
                        <input
                            type="text"
                            value={verifyId}
                            onChange={(e) => setVerifyId(e.target.value)}
                            className="flex-1 bg-transparent px-4 py-2 text-white focus:outline-none text-lg"
                            placeholder="Enter Credential ID (e.g. 1)"
                        />
                        <button
                            type="submit"
                            disabled={verifyLoading}
                            className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-lg font-bold transition-transform hover:scale-105 disabled:opacity-50 disabled:scale-100"
                        >
                            {verifyLoading ? "Verifying..." : "Verify Credential"}
                        </button>
                    </form>

                    {verifiedData && (
                        <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 animate-slide-up">
                            <div className="bg-slate-700/50 p-4 border-b border-slate-700 flex justify-between items-center">
                                <h4 className="font-bold text-white flex items-center gap-2">
                                    ✅ Verified Blockchain Record
                                </h4>
                                <span className="text-xs bg-green-500/20 text-green-400 px-3 py-1 rounded-full border border-green-500/30">Valid Signature</span>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs uppercase font-bold text-slate-500">Credential ID</label>
                                        <div className="text-white font-mono text-lg">{verifiedData.id}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs uppercase font-bold text-slate-500">Student Address</label>
                                        <div className="text-white font-mono text-sm break-all">{verifiedData.student}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs uppercase font-bold text-slate-500">Issue Date</label>
                                        <div className="text-white">{verifiedData.timestamp}</div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs uppercase font-bold text-slate-500">Digital Asset (IPFS)</label>
                                        <div className="text-blue-400 font-mono text-sm truncate">{verifiedData.ipfsHash}</div>
                                    </div>

                                    <div className="pt-4">
                                        {(() => {
                                            // Simulated IPFS Retrieval
                                            const savedFile = localStorage.getItem(`ipfs_${verifiedData.ipfsHash}`);
                                            if (savedFile) {
                                                const file = JSON.parse(savedFile);
                                                return (
                                                    <a
                                                        href={file.data}
                                                        download={file.name}
                                                        className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                                        </svg>
                                                        Download Original Certificate
                                                    </a>
                                                );
                                            } else {
                                                return (
                                                    <div className="bg-red-900/20 border border-red-900/50 p-4 rounded text-center">
                                                        <p className="text-red-400 text-sm mb-2">⚠ Document not found on local simulated node.</p>
                                                        <a href={`https://ipfs.io/ipfs/${verifiedData.ipfsHash}`} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline">Try Public IPFS Gateway &rarr;</a>
                                                    </div>
                                                );
                                            }
                                        })()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === "career" && (
                <div className="bg-slate-900 p-8 rounded-xl shadow-2xl border border-slate-800">
                    <h2 className="text-2xl font-bold mb-2 text-purple-400">AI Career Assistant</h2>
                    <p className="text-slate-400 mb-6">Upload your resume and specify your target role to get AI-powered recommendations.</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-300 mb-2">1. Upload Resume (PDF/DOC)</label>
                            <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-purple-500 transition-colors bg-slate-800/50">
                                <input
                                    type="file"
                                    onChange={handleFileChange}
                                    accept=".pdf,.doc,.docx"
                                    className="hidden"
                                    id="resume-upload"
                                />
                                <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                    </svg>
                                    <span className="text-purple-400 font-bold hover:underline">Click to Upload</span>
                                    {resumeFile && (
                                        <div className="mt-2 text-sm text-green-400 bg-green-900/20 px-3 py-1 rounded">
                                            {resumeFile.name}
                                        </div>
                                    )}
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-300 mb-2">2. Desired Job Role</label>
                            <input
                                type="text"
                                value={desiredRole}
                                onChange={(e) => setDesiredRole(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded p-4 text-white focus:border-purple-500 focus:outline-none h-[104px]"
                                placeholder="e.g. 'Blockchain Developer', 'Frontend Engineer'..."
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleAnalyze}
                        disabled={analyzing || !resumeFile || !desiredRole}
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-bold shadow-lg disabled:opacity-50 transition-all text-lg"
                    >
                        {analyzing ? "Analyzing Resume & Matching Jobs..." : "Analyze & Find Jobs"}
                    </button>

                    {careerProfile && (
                        <div className="mt-8 space-y-8 animate-fade-in">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-4">Skill Analysis for "{careerProfile.targetRole}"</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <h4 className="text-sm text-green-400 uppercase font-bold mb-2">Your Skills</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {careerProfile.skills.map(skill => (
                                                    <span key={skill} className="bg-green-900/30 text-green-300 px-3 py-1 rounded text-sm border border-green-900">{skill}</span>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="text-sm text-red-400 uppercase font-bold mb-2">Missing Skills</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {careerProfile.missingSkills.map(skill => (
                                                    <span key={skill} className="bg-red-900/30 text-red-300 px-3 py-1 rounded text-sm border border-red-900">{skill}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-white mb-4">Recommended Actions</h3>
                                    <div className="space-y-3">
                                        {careerProfile.recommendations.map((rec, i) => (
                                            <div key={i} className="bg-slate-800 p-4 rounded border border-slate-700">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <span className="text-xs font-bold text-blue-400 uppercase">{rec.type}</span>
                                                        <h4 className="font-bold text-white">{rec.title}</h4>
                                                        {rec.provider && <p className="text-sm text-slate-400">{rec.provider}</p>}
                                                    </div>
                                                    <button className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded">Start</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Job Matches Section */}
                            {jobMatches.length > 0 && (
                                <div>
                                    <div className="flex justify-between items-center mb-4 border-t border-slate-800 pt-8">
                                        <h3 className="text-2xl font-bold text-orange-400">🔥 Live Job Matches (Daily Feed)</h3>
                                        <button
                                            onClick={async () => {
                                                if (careerProfile?.skills) {
                                                    const newJobs = await getJobRecommendations(careerProfile.skills, true);
                                                    setJobMatches(newJobs);
                                                }
                                            }}
                                            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-400 px-3 py-1 rounded border border-slate-700"
                                        >
                                            ↻ Refresh Feed
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {jobMatches.map((job, index) => (
                                            <div key={job.id || index} className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-orange-500 transition-all cursor-pointer group">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div className="bg-orange-900/20 p-2 rounded">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                        </svg>
                                                    </div>
                                                    <span className="bg-green-900/30 text-green-400 text-xs font-bold px-2 py-1 rounded">{job.match || "N/A"} Match</span>
                                                </div>
                                                <h4 className="text-lg font-bold text-white mb-1 group-hover:text-orange-400 transition-colors">{job.title || "Unknown Title"}</h4>
                                                <p className="text-slate-400 text-sm mb-4">{job.company || "Unknown Company"}</p>
                                                <div className="flex flex-wrap gap-2 mb-4">
                                                    {(Array.isArray(job.requirements) ? job.requirements : []).slice(0, 3).map((req, j) => (
                                                        <span key={j} className="text-xs bg-slate-900 text-slate-300 px-2 py-1 rounded">{req}</span>
                                                    ))}
                                                </div>
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-slate-500">{job.salary}</span>
                                                    <a
                                                        href={job.link || `https://www.google.com/search?q=${encodeURIComponent(job.title + " jobs")}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-orange-400 font-bold hover:underline"
                                                    >
                                                        Apply Now &rarr;
                                                    </a>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Interview Prep Tab */}
            {activeTab === "interview" && (
                <div className="animate-fade-in">
                    <InterviewCoach role={desiredRole || ""} />
                </div>
            )}

        </div>
    );
};

export default StudentDashboard;
