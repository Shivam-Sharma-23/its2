import type { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getCounselors = async (req: Request, res: Response): Promise<void> => {
  try {
    const counselors = await prisma.user.findMany({
      where: { role: 'COUNSELOR' },
      select: { id: true, name: true, university: true, interests: true }
    });
    res.json(counselors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch counselors' });
  }
};

export const bookSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { counselorId, date, notes } = req.body;
    const studentId = req.user?.userId;

    if (!studentId || !counselorId || !date) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const session = await prisma.session.create({
      data: {
        student_id: studentId,
        counselor_id: counselorId,
        date: new Date(date),
        notes: notes || ''
      }
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ error: 'Failed to book session' });
  }
};

export const getSessions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const sessions = await prisma.session.findMany({
      where: role === 'COUNSELOR' ? { counselor_id: userId } : { student_id: userId },
      include: {
        student: { select: { name: true, email: true } },
        counselor: { select: { name: true, email: true } }
      },
      orderBy: { date: 'asc' }
    });

    res.json(sessions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
};
