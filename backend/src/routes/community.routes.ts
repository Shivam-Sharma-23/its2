import { Router } from 'express';
import { createPost, getPosts, addComment, upvotePost } from '../controllers/community.controller';
import { authenticateUser } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', authenticateUser, createPost);
router.get('/', getPosts);
router.post('/:postId/comments', authenticateUser, addComment);
router.post('/:postId/upvote', authenticateUser, upvotePost);

export default router;
