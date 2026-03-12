import { Router } from 'express';
import { getCounselors, bookSession, getSessions } from '../controllers/wellness.controller';
import { authenticateUser } from '../middlewares/auth.middleware';

const router = Router();

router.get('/counselors', authenticateUser, getCounselors);
router.post('/book', authenticateUser, bookSession);
router.get('/sessions', authenticateUser, getSessions);

export default router;
