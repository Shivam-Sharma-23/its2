import type { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';
import { GoogleGenAI } from '@google/genai';

export const getChatHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Demo bypass: Return mock history so the UI doesn't crash on fetch
    res.json([
      { id: "mock-1", session_title: "Calculus III Integrals", created_at: new Date() },
      { id: "mock-2", session_title: "Intro to Macroeconomics", created_at: new Date(Date.now() - 86400000) }
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};

export const chatWithTutor = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Fallback to a demo dummy user ID if no token was provided in the header.
    const userId = req.user?.userId || "demo-student-id-001";
    const { message, chatId } = req.body;

    if (!message) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    let history: any[] = [];
    const mockChatId = chatId || "demo-" + Date.now();

    // Append user message to history
    history.push({ role: 'user', content: message });

    // Format history for Gemini API natively
    const formattedContents = history.map(msg => ({
      role: msg.role === 'ai' ? 'model' : 'user', 
      parts: [{ text: msg.content }]
    }));

    try {
      // Generate AI Response - Initialize client here to ensure .env is parsed
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'dummy-key') {
         throw new Error("Invalid API Key");
      }
      
      const ai = new GoogleGenAI({ apiKey });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: formattedContents,
        config: {
          systemInstruction: "You are a highly intelligent, encouraging, and supportive AI Tutor for university students. If the student asks a very simple, direct, or factual question (like 'what is 1+1'), give them the direct answer immediately. If they ask a complex academic question or ask for 'help' understanding a concept, help them understand it step by step via the Socratic method. Format responses with clear markdown."
        }
      });

      const replyText = response.text || "I'm sorry, I couldn't process that.";
      history.push({ role: 'ai', content: replyText });

      // DB Write bypassed for Demo mode
      res.json({
        chatId: mockChatId,
        reply: replyText,
        history
      });

    } catch (apiError) {
      console.error("Gemini GenAI Error:", apiError);
      
      // Fallback for Demo without API Key - Offline Sandbox Engine
      const lowerMsg = message.toLowerCase();
      let fallbackReply = "I am currently running in offline demo mode. ";
      
      if (lowerMsg.includes("homework") || lowerMsg.includes("help")) {
        fallbackReply += "I'd be happy to help with your homework! What specific subject or problem are you working on? For example, is it Calculus, Physics, or Computer Science?";
      } else if (lowerMsg.includes("calculus") || lowerMsg.includes("math") || lowerMsg.includes("integral")) {
        fallbackReply += "Ah, Math! Remember that when calculating integrals, you are essentially finding the area under a curve. Let's break down the function you're trying to integrate. What's the formula?";
      } else if (lowerMsg.includes("react") || lowerMsg.includes("javascript") || lowerMsg.includes("code")) {
        fallbackReply += "Coding is all about breaking big problems into smaller pieces. If you're working with React, remember that UI is just a function of state! Paste the code snippet you're struggling with and we'll debug it together.";
      } else if (lowerMsg.includes("exam") || lowerMsg.includes("test") || lowerMsg.includes("study")) {
        fallbackReply += "Exams can be stressful, but active recall helps immensely! Try writing down everything you know about a topic on a blank sheet of paper before looking at your notes. What's the first topic on the syllabus?";
      } else {
        fallbackReply += "I encountered an error trying to reach the Gemini API (it might be rate limited or the API key might be missing). Please try again in a few moments or check your server logs.";
      }

      history.push({ role: 'ai', content: fallbackReply });
      
      res.json({ chatId: mockChatId, reply: fallbackReply, history });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Chat failed' });
  }
};
