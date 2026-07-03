import { Request, Response } from 'express';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import prisma from '../services/db';
import { logActivity } from '../middleware/logger';
import { AuthenticatedRequest } from '../middleware/auth';

export async function register(req: Request, res: Response) {
  try {
    const { email, password, username } = req.body;
    if (!email || !password || !username) {
      return res.status(400).json({ error: 'Email, password and username are required' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email is already registered' });
    }

    const rounds = parseInt(process.env.BCRYPT_ROUNDS || '10', 10);
    const hashedPassword = await bcrypt.hash(password, rounds);

    // Resolve or create USER role
    let userRole = await prisma.role.findUnique({ where: { name: 'USER' } });
    if (!userRole) {
      userRole = await prisma.role.create({
        data: { name: 'USER', description: 'Regular visitor' }
      });
    }

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        username,
        roleId: userRole.id,
        active: true
      }
    });

    await logActivity('User Registration', `User ${username} registered`, req);

    return res.json({
      success: true,
      message: 'Registration successful'
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ 
      where: { email },
      include: { role: true }
    });
    if (!user) {
      await logActivity('Login Failed', `Invalid credentials for ${email}`, req);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.active) {
      await logActivity('Login Failed', `Account inactive for ${email}`, req);
      return res.status(403).json({ error: 'Account is disabled. Please contact administrator.' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      await logActivity('Login Failed', `Invalid password for ${email}`, req);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const secret = process.env.JWT_SECRET || 'node-x-super-secret';
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiration

    // Create session placeholder first
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        token: 'temp_token_' + Math.random(),
        expiresAt
      }
    });

    // Create JWT containing session information
    const token = jwt.sign({ sessionId: session.id, userId: user.id }, secret, {
      expiresIn: '7d'
    });

    // Update with real signed JWT token
    await prisma.session.update({
      where: { id: session.id },
      data: { token }
    });

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      expires: expiresAt
    });

    await logActivity('Login Success', `User ${user.username} logged in`, req);

    return res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role?.name || 'USER'
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

export async function logout(req: AuthenticatedRequest, res: Response) {
  try {
    const token = req.cookies?.token;
    if (token) {
      await prisma.session.delete({ where: { token } }).catch(() => {});
    }

    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    if (req.user) {
      await logActivity('Logout Success', `User ${req.user.username} logged out`, req);
    }

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

export async function getSession(req: AuthenticatedRequest, res: Response) {
  return res.json({
    authenticated: true,
    user: req.user
  });
}
