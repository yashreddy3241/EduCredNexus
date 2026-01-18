
import React, { useState } from "react";
import { generateInterviewQuestion, evaluateInterviewAnswer } from "../services/aiService";

const InterviewCoach = ({ role }) => {
    const [targetRole, setTargetRole] = useState(role || "");
    const [started, setStarted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [evaluation, setEvaluation] = useState(null);
    const [history, setHistory] = useState([]);

    const handleStart = async () => {
        if (!targetRole) return;
        setStarted(true);
        setLoading(true);
        const q = await generateInterviewQuestion(targetRole);
        setQuestion(q);
        setLoading(false);
        setAnswer("");
        setEvaluation(null);
    };

    const handleSubmit = async () => {
        if (!answer) return;
        setLoading(true);
        const result = await evaluateInterviewAnswer(question, answer);
        setEvaluation(result);
        setHistory([...history, { q: question, a: answer, score: result.score }]);
        setLoading(false);
    };

    const handleNext = async () => {
        setEvaluation(null);
        await handleStart();
    };

    if (!started) {
        return (
            <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">
                <div className="text-6xl mb-4">🎤</div>
                <h2 className="text-2xl font-bold text-white mb-2">AI Interview Coach</h2>
                <p className="text-slate-400 mb-6">
                    Practice for your Dream Job. Get real-time feedback on your answers instantly.
                </p>

                <div className="max-w-md mx-auto mb-6">
                    <label className="block text-left text-sm font-bold text-slate-300 mb-2">Target Role for Interview</label>
                    <input
                        type="text"
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-4 py-3 text-white text-center focus:border-purple-500 focus:outline-none"
                        placeholder="e.g. Senior Product Manager"
                    />
                </div>

                <button
                    onClick={handleStart}
                    disabled={!targetRole}
                    className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-full transition-all shadow-lg shadow-purple-900/50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Start Mock Interview
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">Mock Interview: {role}</h3>
                <span className="text-sm text-slate-400">Questions Answered: {history.length}</span>
            </div>

            {/* Question Card */}
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-6 relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-t-xl"></div>
                <h4 className="text-slate-400 text-sm uppercase tracking-wider mb-2">AI Interviewer Asks:</h4>
                {loading && !question ? (
                    <div className="animate-pulse flex space-x-4">
                        <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                    </div>
                ) : (
                    <p className="text-2xl font-medium text-white">"{question}"</p>
                )}
            </div>

            {/* Answer & Evaluation Area */}
            {!evaluation ? (
                <div className="mb-6">
                    <textarea
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-white focus:outline-none focus:border-purple-500 h-40 resize-none"
                        placeholder="Type your answer here..."
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        disabled={loading}
                    ></textarea>
                    <button
                        onClick={handleSubmit}
                        disabled={loading || !answer}
                        className={`w-full mt-4 py-3 rounded-lg font-bold transition-all ${loading ? 'bg-slate-700 text-slate-500' : 'bg-green-600 hover:bg-green-700 text-white'}`}
                    >
                        {loading ? "Analyzing Answer..." : "Submit Answer"}
                    </button>
                </div>
            ) : (
                <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 mb-6 animate-fade-in">
                    <div className="flex items-center gap-4 mb-4 border-b border-slate-800 pb-4">
                        <div className={`text-4xl font-bold ${evaluation.score >= 7 ? 'text-green-500' : 'text-orange-500'}`}>
                            {evaluation.score}/10
                        </div>
                        <div>
                            <h4 className="text-white font-bold">Feedback</h4>
                            <p className="text-slate-400 text-sm">{evaluation.feedback}</p>
                        </div>
                    </div>

                    <div className="bg-slate-800/50 p-4 rounded-lg mb-6">
                        <h5 className="text-slate-300 font-bold text-sm mb-1">💡 Suggested Improvement</h5>
                        <p className="text-slate-400 text-sm italic">"{evaluation.betterAnswer}"</p>
                    </div>

                    <button
                        onClick={handleNext}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg"
                    >
                        Next Question &rarr;
                    </button>
                </div>
            )}
        </div>
    );
};

export default InterviewCoach;
