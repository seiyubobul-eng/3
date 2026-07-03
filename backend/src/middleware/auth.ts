import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import prisma from '../services/db';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    username: string;
    role: string;
  };
}

export async function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const secret = process.env.JWT_SECRET || 'node-x-super-secret';
    const decoded = jwt.verify(token, secret) as { sessionId: string; userId: string };

    const session = await prisma.session.findUnique({
      where: { token },
      include: { 
        user: {
          include: { role: true }
        } 
      }
    });

    if (!session || !session.user.active || session.expiresAt < new Date()) {
      if (session) {
        await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      }
      return res.status(401).json({ error: 'Session expired, inactive or invalid' });
    }

    req.user = {
      id: session.user.id,
      email: session.user.email,
      username: session.user.username,
      role: session.user.role?.name || 'USER'
    };

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Authentication invalid' });
  }
}

export async function optionalAuthMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.token;
    if (token) {
      const secret = process.env.JWT_SECRET || 'node-x-super-secret';
      const decoded = jwt.verify(token, secret) as { sessionId: string; userId: string };

      const session = await prisma.session.findUnique({
        where: { token },
        include: { 
          user: {
            include: { role: true }
          } 
        }
      });

      if (session && session.user.active && session.expiresAt > new Date()) {
        req.user = {
          id: session.user.id,
          email: session.user.email,
          username: session.user.username,
          role: session.user.role?.name || 'USER'
        };
      }
    }
  } catch (err) {
    // Ignore validation errors for optional authentication
  }
  next();
}

export async function adminMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  await authMiddleware(req, res, () => {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only administrators are allowed to perform this action' });
    }
    next();
  });
}

