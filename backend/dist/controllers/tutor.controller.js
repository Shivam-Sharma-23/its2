"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatWithTutor = exports.getChatHistory = void 0;
const db_1 = __importDefault(require("../config/db"));
const genai_1 = require("@google/genai");
const ai = new genai_1.GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'dummy-key' });
const getChatHistory = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const chats = await db_1.default.aiChat.findMany({
            where: { user_id: userId },
            orderBy: { created_at: 'desc' },
            select: { id: true, session_title: true, transcript: true, created_at: true }
        });
        res.json(chats);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch chat history' });
    }
};
exports.getChatHistory = getChatHistory;
const chatWithTutor = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const { message, chatId } = req.body;
        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        if (!message) {
            res.status(400).json({ error: 'Message is required' });
            return;
        }
        let chatRecord;
        let history = [];
        // Load existing chat or create new
        if (chatId) {
            chatRecord = await db_1.default.aiChat.findUnique({ where: { id: chatId } });
            if (chatRecord && chatRecord.user_id === userId) {
                history = chatRecord.transcript;
            }
            else {
                res.status(404).json({ error: 'Chat not found' });
                return;
            }
        }
        else {
            // Generate a quick title based on first message
            const title = message.length > 30 ? message.substring(0, 30) + '...' : message;
            chatRecord = await db_1.default.aiChat.create({
                data: {
                    user_id: userId,
                    session_title: title,
                    transcript: []
                }
            });
        }
        // Append user message to history
        history.push({ role: 'user', content: message });
        // Format history for Gemini API natively
        const formattedContents = history.map(msg => ({
            role: msg.role === 'ai' ? 'model' : 'user', // Gemini expects 'model' instead of 'ai'
            parts: [{ text: msg.content }]
        }));
        // Add a system-like prompt at the beginning of the context payload
        formattedContents.unshift({
            role: 'user',
            parts: [{ text: "System Context: You are a highly intelligent, encouraging, and supportive AI Tutor for university students. Help them understand complex topics step by step via the Socratic method. Do not just give answers. Format responses with clear markdown." }]
        });
        try {
            // Generate AI Response
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: formattedContents,
            });
            const replyText = response.text || "I'm sorry, I couldn't process that.";
            // Append AI response to history
            history.push({ role: 'ai', content: replyText });
            // Update Database
            await db_1.default.aiChat.update({
                where: { id: chatRecord.id },
                data: { transcript: history }
            });
            res.json({
                chatId: chatRecord.id,
                reply: replyText,
                history
            });
        }
        catch (apiError) {
            console.error("Gemini GenAI Error:", apiError);
            // Fallback for Demo without API Key
            const fallbackReply = "I am a simulated AI Tutor. You asked: '" + message + "'. Please configure a valid GEMINI_API_KEY in the backend .env to interact with my full cognitive capabilities!";
            history.push({ role: 'ai', content: fallbackReply });
            await db_1.default.aiChat.update({
                where: { id: chatRecord.id },
                data: { transcript: history }
            });
            res.json({ chatId: chatRecord.id, reply: fallbackReply, history });
        }
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Chat failed' });
    }
};
exports.chatWithTutor = chatWithTutor;
