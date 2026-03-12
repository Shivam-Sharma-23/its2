import { Router } from 'express';
import { getInternships, getUserSkills, analyzeResume } from '../controllers/career.controller';
import { authenticateUser } from '../middlewares/auth.middleware';

const router = Router();

router.get('/internships', authenticateUser, getInternships);
router.get('/skills', authenticateUser, getUserSkills);
router.post('/analyze-resume', authenticateUser, analyzeResume);

export default router;
