import { getTextFromPDF } from "../utils/pdfParser";

// Helper: Fetch with Timeout (60 seconds default)
const fetchWithTimeout = async (resource, options = {}) => {
    const { timeout = 60000 } = options;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(resource, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(id);
        return response;
    } catch (error) {
        clearTimeout(id);
        throw error;
    }
};

// Call Local Ollama Instance
export const analyzeResume = async (file, desiredRole) => {
    let resumeText = "";

    // Extract Text
    try {
        if (file.type === "application/pdf") {
            resumeText = await getTextFromPDF(file);
        } else {
            resumeText = await file.text();
        }
    } catch (e) {
        console.error("Parsing Error", e);
        resumeText = "User uploaded a file but parsing failed.";
    }

    // UPDATED PROMPT: Asks for MORE recommendations (3 Projects + 3 Courses)
    const prompt = `
    You are an expert Career Coach AI. 
    
    INPUT DATA:
    - RESUME TEXT: "${resumeText.slice(0, 3000).replace(/"/g, "'")}"
    - TARGET ROLE: "${desiredRole}"

    YOUR TASK:
    1. Extract the top 5 technical skills from the resume.
    2. Compare them against the TARGET ROLE.
    3. Identify 2 critical MISSING skills for that role.
    4. Suggest 6 specific learning actions (3 Projects + 3 Courses) to bridge the gap.

    OUTPUT FORMAT:
    Return ONLY valid JSON.
    Structure:
    {
      "targetRole": "${desiredRole}",
      "skills": ["Skill1", "Skill2", "Skill3", "Skill4", "Skill5"],
      "missingSkills": ["MissingSkill1", "MissingSkill2"],
      "recommendations": [
        { "type": "Project", "title": "Build a X using Y", "provider": "Self-Paced" },
        { "type": "Project", "title": "Project Title 2", "provider": "GitHub/Self" },
        { "type": "Project", "title": "Project Title 3", "provider": "Self-Paced" },
        { "type": "Course", "title": "Course Title 1", "provider": "Provider Name" },
        { "type": "Course", "title": "Course Title 2", "provider": "Provider Name" },
        { "type": "Course", "title": "Course Title 3", "provider": "Provider Name" }
      ]
    }
    `;

    try {
        const response = await fetchWithTimeout("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "phi3:mini",
                prompt: prompt,
                stream: false,
                format: "json",
                options: { temperature: 0.1 }
            }),
            timeout: 90000 // 90s timeout for analysis
        });

        if (!response.ok) throw new Error("Ollama connection failed.");

        const data = await response.json();
        let jsonStr = data.response;

        // Robust cleanup: extract JSON object
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            jsonStr = jsonMatch[0];
        }

        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("AI Analysis Error:", error);
        return {
            targetRole: desiredRole,
            skills: ["Analysis Timeout/Error"],
            missingSkills: ["Check Local AI Connection"],
            recommendations: []
        };
    }
};

// Helper to generate realistic fallback jobs if AI fails
const generateFallbackJobs = (role) => {
    const r = role || "Software Engineer";
    const companies = ["Google", "Microsoft", "Amazon", "Netflix", "Spotify", "Tesla", "OpenAI", "StartUp Inc", "TechSolutions", "FinTech Global"];

    // Pick 3 random companies
    const shuffled = companies.sort(() => 0.5 - Math.random());

    return [
        {
            id: 101,
            title: `Senior ${r}`,
            company: shuffled[0],
            match: "92% (Est)",
            requirements: ["Experience", "Leadership", "Communication"],
            salary: "$130k - $170k",
            link: `https://www.google.com/search?q=${encodeURIComponent("Senior " + r + " " + shuffled[0] + " jobs")}&ibp=htl;jobs`
        },
        {
            id: 102,
            title: `${r} (Remote)`,
            company: shuffled[1],
            match: "88% (Est)",
            requirements: ["Problem Solving", "Teamwork"],
            salary: "$90k - $120k",
            link: `https://www.google.com/search?q=${encodeURIComponent(r + " " + shuffled[1] + " jobs")}&ibp=htl;jobs`
        },
        {
            id: 103,
            title: `Junior ${r}`,
            company: shuffled[2],
            match: "85% (Est)",
            requirements: ["Learning", "Basic Skills"],
            salary: "$70k - $90k",
            link: `https://www.google.com/search?q=${encodeURIComponent("Junior " + r + " " + shuffled[2] + " jobs")}&ibp=htl;jobs`
        }
    ];
};

// Generate Dynamic Job Listings via Ollama
// Caches results for 24 hours to simulate a daily feed
export const getJobRecommendations = async (skills, role, forceRefresh = false) => {
    const targetRole = role || "Technology Professional";

    // Check for bad skills from previous step
    let safeSkills = skills;
    if (!skills || skills.length === 0 || skills[0].includes("Error") || skills[0].includes("Timeout")) {
        console.warn("Invalid skills detected, using generic skills for job search.");
        safeSkills = ["Relevant Technical Skills", "Communication", "Problem Solving"];
    }

    // Sanitize role for cache key
    const safeRole = targetRole.toLowerCase().replace(/[^a-z0-9]/g, "");
    const cacheKey = `educred_jobs_${safeRole}_${safeSkills.sort().join('_')}`;
    const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 Hours

    // 1. Check Cache (if not forced)
    if (!forceRefresh) {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
            try {
                const { timestamp, data } = JSON.parse(cached);
                if (Date.now() - timestamp < CACHE_DURATION) {
                    console.log("Using Cached Jobs");
                    return data;
                }
            } catch (e) {
                console.error("Cache parse error", e);
                localStorage.removeItem(cacheKey);
            }
        }
    }

    // 2. Fetch New Data (AI)
    const randomSeed = Math.floor(Math.random() * 10000);
    const date = new Date().toLocaleDateString();

    const prompt = `
    You are a Tech Recruiter sourcing candidates as of ${date}.
    Role: "${targetRole}"
    Random Seed: ${randomSeed}
    
    Skills: ${safeSkills.join(", ")}.
    
    Generate 3 distinct, REALISTIC job postings for "${targetRole}".
    Use REAL company names (e.g. Google, Amazon, Stripe, or realistic startup names). Do NOT use generic names like "Tech Corp A".
    Include a "link" field (Google Search URL).

    OUTPUT FORMAT:
    Return ONLY valid JSON (Array of Objects).
    [
      { 
        "id": 1, 
        "title": "Senior ${targetRole}", 
        "company": "Google", 
        "match": "95%", 
        "requirements": ["Req1", "Req2"], 
        "salary": "$120k",
        "link": "https://www.google.com/search?q=Senior+${targetRole.replace(/ /g, "+")}+Google+jobs"
      }
    ]
    `;

    try {
        const response = await fetchWithTimeout("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "phi3:mini",
                prompt: prompt,
                stream: false,
                format: "json",
                options: {
                    temperature: 0.9 // High randomness for job variety
                }
            }),
            timeout: 60000 // 60s timeout
        });

        if (!response.ok) throw new Error("AI Connection Failed");

        const data = await response.json();
        let jsonStr = data.response;

        // Robust cleanup: extract JSON array
        const jsonMatch = jsonStr.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            jsonStr = jsonMatch[0];
        }

        let jobs = JSON.parse(jsonStr);

        // Validator
        if (!Array.isArray(jobs) || jobs.length === 0 || !jobs[0].title) {
            throw new Error("Invalid structure");
        }

        // 3. Save to Cache
        localStorage.setItem(cacheKey, JSON.stringify({
            timestamp: Date.now(),
            data: jobs
        }));

        return jobs;

    } catch (error) {
        console.error("Job AI Error:", error);
        // Fallback: Generate valid dummy jobs instead of showing error
        return generateFallbackJobs(targetRole);
    }
};

// --- INTERVIEW COACH AI ---

export const generateInterviewQuestion = async (role) => {
    const prompt = `
    You are a Technical Interviewer.
    Generate ONE technical or behavioral interview question for the role of: "${role}".
    
    OUTPUT FORMAT:
    Return ONLY the raw question text. No JSON. No "Here is a question".
    Example Output: "Explain the difference between let and var in JavaScript."
    `;

    try {
        const response = await fetchWithTimeout("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "phi3:mini",
                prompt: prompt,
                stream: false,
                options: { temperature: 1.0 } // Creative questions
            }),
            timeout: 30000
        });

        if (!response.ok) throw new Error("AI Failed");
        const data = await response.json();
        return data.response.trim();

    } catch (error) {
        console.error("Q Gen Error:", error);
        return "Describe a challenging technical problem you solved recently."; // Fallback
    }
};

export const evaluateInterviewAnswer = async (question, answer) => {
    const prompt = `
    You are a Senior Technical Interviewer.
    
    Question: "${question}"
    Candidate Answer: "${answer}"
    
    Task: Evaluate the answer.
    
    OUTPUT FORMAT:
    Return ONLY valid JSON:
    {
      "score": 8,
      "feedback": "Good explanation but missed...",
      "betterAnswer": "A stronger answer would mention..."
    }
    `;

    try {
        const response = await fetchWithTimeout("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "phi3:mini",
                prompt: prompt,
                stream: false,
                format: "json",
                options: { temperature: 0.1 } // Strict evaluation
            }),
            timeout: 45000
        });

        if (!response.ok) throw new Error("AI Failed");
        const data = await response.json();
        let jsonStr = data.response;
        // Robust cleanup
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        if (jsonMatch) jsonStr = jsonMatch[0];

        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Eval Error:", error);
        return {
            score: 5,
            feedback: "Could not evaluate answer via AI (Service Timeout).",
            betterAnswer: "N/A"
        };
    }
};
