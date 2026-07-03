import { Response } from 'express';
import prisma from '../services/db';
import { logActivity } from '../middleware/logger';
import { AuthenticatedRequest } from '../middleware/auth';

// Middleware or check helper inside controller: ensure only ADMIN role can execute
function checkAdmin(req: AuthenticatedRequest, res: Response): boolean {
  if (req.user?.role !== 'ADMIN') {
    res.status(403).json({ error: 'Only administrators can perform this action' });
    return false;
  }
  return true;
}

// List all users in system
export async function listUsers(req: AuthenticatedRequest, res: Response) {
  if (!checkAdmin(req, res)) return;
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        username: true,
        active: true,
        createdAt: true,
        role: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json({ success: true, users });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

// Enable/disable user accounts
export async function updateUserStatus(req: AuthenticatedRequest, res: Response) {
  if (!checkAdmin(req, res)) return;
  try {
    const { id } = req.params;
    const { active } = req.body;

    if (active === undefined) {
      return res.status(400).json({ error: 'Active status is required' });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { active: !!active }
    });

    await logActivity('Admin Action', `Toggled active status for user ${updated.email} to ${updated.active}`, req);
    return res.json({ success: true, user: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

// Alter roles of users
export async function updateUserRole(req: AuthenticatedRequest, res: Response) {
  if (!checkAdmin(req, res)) return;
  try {
    const { id } = req.params;
    const { roleName } = req.body;

    if (!roleName) {
      return res.status(400).json({ error: 'Role name is required' });
    }

    let role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) {
      role = await prisma.role.create({
        data: { name: roleName, description: `Custom role ${roleName}` }
      });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { roleId: role.id }
    });

    await logActivity('Admin Action', `Updated role of user ${updated.email} to ${roleName}`, req);
    return res.json({ success: true, user: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

// Delete user account
export async function deleteUser(req: AuthenticatedRequest, res: Response) {
  if (!checkAdmin(req, res)) return;
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await prisma.user.delete({ where: { id } });

    await logActivity('Admin Action', `Deleted user account ${user.email}`, req);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}
