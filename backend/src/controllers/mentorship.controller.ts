import type { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getMentors = async (req: Request, res: Response): Promise<void> => {
  try {
    const mentors = await prisma.user.findMany({
      where: { role: 'MENTOR' },
      select: {
        id: true,
        name: true,
        university: true,
        mentorProfile: true,
        receivedReviews: {
          select: { rating: true }
        }
      }
    });

    // Calculate derived fields (average rating)
    const formattedMentors = mentors.map(m => {
      const avgRating = m.receivedReviews.length > 0 
        ? m.receivedReviews.reduce((sum, r) => sum + r.rating, 0) / m.receivedReviews.length 
        : 0;
      
      return {
        id: m.id,
        name: m.name,
        university: m.university,
        bio: m.mentorProfile?.bio,
        expertise: m.mentorProfile?.expertise,
        industry: m.mentorProfile?.industry,
        availability: m.mentorProfile?.availability,
        rating: avgRating.toFixed(1)
      };
    });

    res.json(formattedMentors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch mentors' });
  }
};

export const requestMentorship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { mentorId, message } = req.body;
    const studentId = req.user?.userId;

    if (!studentId || !mentorId) {
       res.status(400).json({ error: 'Missing required fields' });
       return;
    }

    const request = await prisma.mentorshipRequest.create({
      data: {
        student_id: studentId,
        mentor_id: mentorId,
        message
      }
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create request' });
  }
};

export const scheduleSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { mentorId, date, notes } = req.body;
    const studentId = req.user?.userId;

    if (!studentId || !mentorId || !date) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    // Relying on the underlying Session model created during Mental Health phase
    // since session dynamics are identical (student -> authority figure).
    const session = await prisma.session.create({
      data: {
        student_id: studentId,
        counselor_id: mentorId, 
        date: new Date(date),
        notes
      }
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ error: 'Failed to schedule session' });
  }
};
