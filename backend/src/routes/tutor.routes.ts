import { Router } from 'express';
import { getChatHistory, chatWithTutor } from '../controllers/tutor.controller';
import { authenticateUser } from '../middlewares/auth.middleware';

const router = Router();

router.get('/chats', getChatHistory);
router.post('/chat', chatWithTutor);

export default router;
