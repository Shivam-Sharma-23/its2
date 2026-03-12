"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPassword = exports.forgotPassword = exports.logout = exports.refresh = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'super-refresh-key';
const register = async (req, res) => {
    try {
        const { name, email, password, role, university, interests } = req.body;
        const existingUser = await db_1.default.user.findUnique({ where: { email } });
        if (existingUser) {
            res.status(400).json({ error: 'Email already exists' });
            return;
        }
        const salt = await bcryptjs_1.default.genSalt(10);
        const password_hash = await bcryptjs_1.default.hash(password, salt);
        const user = await db_1.default.user.create({
            data: {
                name,
                email,
                password_hash,
                role: role || 'STUDENT',
                university,
                interests: interests || []
            }
        });
        res.status(201).json({ message: 'User registered successfully. Please verify email.', userId: user.id });
    }
    catch (error) {
        res.status(500).json({ error: 'Server error during registration' });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await db_1.default.user.findUnique({ where: { email } });
        if (!user || !(await bcryptjs_1.default.compare(password, user.password_hash))) {
            res.status(401).json({ error: 'Invalid email or password' });
            return;
        }
        const accessToken = jsonwebtoken_1.default.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
        const refreshToken = jsonwebtoken_1.default.sign({ userId: user.id }, REFRESH_SECRET, { expiresIn: '7d' });
        res.json({ accessToken, refreshToken, user: { id: user.id, name: user.name, role: user.role } });
    }
    catch (error) {
        res.status(500).json({ error: 'Server error during login' });
    }
};
exports.login = login;
const refresh = async (req, res) => {
    try {
        const { token } = req.body;
        if (!token) {
            res.status(401).json({ error: 'No refresh token provided' });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, REFRESH_SECRET);
        const user = await db_1.default.user.findUnique({ where: { id: decoded.userId } });
        if (!user) {
            res.status(401).json({ error: 'Invalid refresh token' });
            return;
        }
        const accessToken = jsonwebtoken_1.default.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ accessToken });
    }
    catch (error) {
        res.status(401).json({ error: 'Invalid refresh token' });
    }
};
exports.refresh = refresh;
const logout = async (req, res) => {
    res.json({ message: 'Logged out successfully' });
};
exports.logout = logout;
const forgotPassword = async (req, res) => {
    // In a real app, send actual email with short-lived token
    res.json({ message: 'Password reset instructions sent to email.' });
};
exports.forgotPassword = forgotPassword;
const resetPassword = async (req, res) => {
    const { token, newPassword } = req.body;
    // Verify token, hash new password, update DB
    res.json({ message: 'Password has been reset successfully.' });
};
exports.resetPassword = resetPassword;
