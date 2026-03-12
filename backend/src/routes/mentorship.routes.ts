import { Router } from 'express';
import { getMentors, requestMentorship, scheduleSession } from '../controllers/mentorship.controller';
import { authenticateUser } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authenticateUser, getMentors);
router.post('/request', authenticateUser, requestMentorship);
router.post('/session', authenticateUser, scheduleSession);

export default router;
