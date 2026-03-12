"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSessions = exports.bookSession = exports.getCounselors = void 0;
const db_1 = __importDefault(require("../config/db"));
const getCounselors = async (req, res) => {
    try {
        const counselors = await db_1.default.user.findMany({
            where: { role: 'COUNSELOR' },
            select: { id: true, name: true, university: true, interests: true }
        });
        res.json(counselors);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch counselors' });
    }
};
exports.getCounselors = getCounselors;
const bookSession = async (req, res) => {
    try {
        const { counselorId, date, notes } = req.body;
        const studentId = req.user?.userId;
        if (!studentId || !counselorId || !date) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }
        const session = await db_1.default.session.create({
            data: {
                student_id: studentId,
                counselor_id: counselorId,
                date: new Date(date),
                notes: notes || ''
            }
        });
        res.status(201).json(session);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to book session' });
    }
};
exports.bookSession = bookSession;
const getSessions = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const role = req.user?.role;
        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const sessions = await db_1.default.session.findMany({
            where: role === 'COUNSELOR' ? { counselor_id: userId } : { student_id: userId },
            include: {
                student: { select: { name: true, email: true } },
                counselor: { select: { name: true, email: true } }
            },
            orderBy: { date: 'asc' }
        });
        res.json(sessions);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch sessions' });
    }
};
exports.getSessions = getSessions;
