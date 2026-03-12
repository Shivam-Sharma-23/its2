"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeResume = exports.getUserSkills = exports.getInternships = void 0;
const db_1 = __importDefault(require("../config/db"));
const genai_1 = require("@google/genai");
const getInternships = async (req, res) => {
    try {
        const internships = await db_1.default.internship.findMany({
            orderBy: { created_at: 'desc' },
            take: 20
        });
        res.json(internships);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch internships' });
    }
};
exports.getInternships = getInternships;
const getUserSkills = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const userSkills = await db_1.default.userSkill.findMany({
            where: { user_id: userId },
            include: { skill: true }
        });
        res.json(userSkills);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch skills' });
    }
};
exports.getUserSkills = getUserSkills;
const analyzeResume = async (req, res) => {
    try {
        const { resumeText } = req.body;
        if (!resumeText) {
            res.status(400).json({ error: 'No resume text provided' });
            return;
        }
        // Initialize Gemini API
        const ai = new genai_1.GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'dummy-key' });
        // Create prompt
        const prompt = `
      You are an expert career counselor. Analyze the following resume text and provide:
      1. A brief summary of the candidate's strongest qualities.
      2. 3 actionable improvements/suggestions.
      3. A list of 5 exact skill tags they should highlight.

      Resume Text:
      "${resumeText.substring(0, 3000)}"

      Format the response as JSON with the structure:
      {
        "summary": "...",
        "improvements": ["...", "..."],
        "recommendedSkills": ["...", "..."]
      }
    `;
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            const responseText = response.text || "{}";
            const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
            const analysis = JSON.parse(cleanJson);
            res.json(analysis);
        }
        catch (apiError) {
            console.error("Gemini API Error:", apiError);
            // Fallback for demo if API key isn't set or fails
            res.json({
                summary: "Strong academic background with growing practical experience.",
                improvements: [
                    "Quantify your achievements with numbers/metrics.",
                    "Add a dedicated 'Projects' section to showcase practical application.",
                    "Tailor the objective statement to the specific role you're applying for."
                ],
                recommendedSkills: ["Python", "Data Analysis", "React", "Project Management", "Communication"]
            });
        }
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to analyze resume' });
    }
};
exports.analyzeResume = analyzeResume;
