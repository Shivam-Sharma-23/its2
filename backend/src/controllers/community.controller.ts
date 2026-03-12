import type { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';

export const createPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, content, tags } = req.body;
    const authorId = req.user?.userId;

    if (!authorId || !title || !content) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const post = await prisma.post.create({
      data: {
        author_id: authorId,
        title,
        content,
        tags: tags || []
      }
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create post' });
  }
};

export const getPosts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { sort = 'newest' } = req.query;
    
    let orderBy: any = { created_at: 'desc' }; // Default newest
    
    if (sort === 'trending') {
      orderBy = { upvotes: 'desc' };
    } else if (sort === 'discussed') {
      orderBy = { comments: { _count: 'desc' } };
    }

    const posts = await prisma.post.findMany({
      include: {
        author: { select: { name: true, university: true } },
        _count: { select: { comments: true } }
      },
      orderBy
    });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
};

export const addComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const postId = req.params.postId as string;
    const { text } = req.body;
    const authorId = req.user?.userId;

    if (!authorId || !text) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const comment = await prisma.comment.create({
      data: {
        post_id: postId,
        author_id: authorId,
        text
      }
    });

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add comment' });
  }
};

export const upvotePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const postId = req.params.postId as string;
    
    const post = await prisma.post.update({
      where: { id: postId },
      data: { upvotes: { increment: 1 } }
    });

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to upvote' });
  }
};
