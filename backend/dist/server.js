"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const wellness_routes_1 = __importDefault(require("./routes/wellness.routes"));
const community_routes_1 = __importDefault(require("./routes/community.routes"));
const mentorship_routes_1 = __importDefault(require("./routes/mentorship.routes"));
const career_routes_1 = __importDefault(require("./routes/career.routes"));
const tutor_routes_1 = __importDefault(require("./routes/tutor.routes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] }
});
app.use(express_1.default.json());
app.use((0, cors_1.default)());
app.use((0, helmet_1.default)());
app.use((0, morgan_1.default)('dev'));
app.use('/api/auth', auth_routes_1.default);
app.use('/api/wellness', wellness_routes_1.default);
app.use('/api/community', community_routes_1.default);
app.use('/api/mentorship', mentorship_routes_1.default);
app.use('/api/career', career_routes_1.default);
app.use('/api/tutor', tutor_routes_1.default);
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('join_chat', (roomId) => {
        socket.join(roomId);
        console.log(`User joined room ${roomId}`);
    });
    socket.on('send_message', (data) => {
        // Basic broadcasting, relying on client for E2E encryption before sending
        socket.to(data.roomId).emit('receive_message', data);
    });
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'Platform API is healthy' });
});
server.listen(PORT, () => {
    console.log(`Server & WebSocket running on port ${PORT}`);
});
