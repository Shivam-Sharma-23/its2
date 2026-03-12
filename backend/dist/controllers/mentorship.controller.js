"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scheduleSession = exports.requestMentorship = exports.getMentors = void 0;
const db_1 = __importDefault(require("../config/db"));
const getMentors = async (req, res) => {
    try {
        const mentors = await db_1.default.user.findMany({
            where: { role: 'MENTOR' },
            select: {
                id: true,
                name: true,
                university: true,
                mentorProfile: true,
                receivedReviews: {
                    select: { rating: true }
                }
            }
        });
        // Calculate derived fields (average rating)
        const formattedMentors = mentors.map(m => {
            const avgRating = m.receivedReviews.length > 0
                ? m.receivedReviews.reduce((sum, r) => sum + r.rating, 0) / m.receivedReviews.length
                : 0;
            return {
                id: m.id,
                name: m.name,
                university: m.university,
                bio: m.mentorProfile?.bio,
                expertise: m.mentorProfile?.expertise,
                industry: m.mentorProfile?.industry,
                availability: m.mentorProfile?.availability,
                rating: avgRating.toFixed(1)
            };
        });
        res.json(formattedMentors);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch mentors' });
    }
};
exports.getMentors = getMentors;
const requestMentorship = async (req, res) => {
    try {
        const { mentorId, message } = req.body;
        const studentId = req.user?.userId;
        if (!studentId || !mentorId) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }
        const request = await db_1.default.mentorshipRequest.create({
            data: {
                student_id: studentId,
                mentor_id: mentorId,
                message
            }
        });
        res.status(201).json(request);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to create request' });
    }
};
exports.requestMentorship = requestMentorship;
const scheduleSession = async (req, res) => {
    try {
        const { mentorId, date, notes } = req.body;
        const studentId = req.user?.userId;
        if (!studentId || !mentorId || !date) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }
        // Relying on the underlying Session model created during Mental Health phase
        // since session dynamics are identical (student -> authority figure).
        const session = await db_1.default.session.create({
            data: {
                student_id: studentId,
                counselor_id: mentorId,
                date: new Date(date),
                notes
            }
        });
        res.status(201).json(session);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to schedule session' });
    }
};
exports.scheduleSession = scheduleSession;
