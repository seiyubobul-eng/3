import { Request } from 'express';
import prisma from '../services/db';

export async function logActivity(event: string, details: string | null = null, req?: Request) {
  try {
    const ipAddress = req ? (req.headers['x-forwarded-for'] as string || req.ip || req.socket.remoteAddress || null) : null;
    const userAgent = req ? (req.headers['user-agent'] || null) : null;

    const userId = req && (req as any).user ? (req as any).user.id : null;

    await prisma.auditLog.create({
      data: {
        userId,
        event,
        details,
        ipAddress,
        userAgent
      }
    });
  } catch (err) {
    console.error('Failed to write activity log:', err);
  }
}
