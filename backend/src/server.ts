import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import http from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/auth.routes';
import wellnessRoutes from './routes/wellness.routes';
import communityRoutes from './routes/community.routes';
import mentorshipRoutes from './routes/mentorship.routes';
import careerRoutes from './routes/career.routes';
import tutorRoutes from './routes/tutor.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/wellness', wellnessRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/mentorship', mentorshipRoutes);
app.use('/api/career', careerRoutes);
app.use('/api/tutor', tutorRoutes);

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
