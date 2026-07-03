"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listUsers = listUsers;
exports.updateUserStatus = updateUserStatus;
exports.updateUserRole = updateUserRole;
exports.deleteUser = deleteUser;
const db_1 = __importDefault(require("../services/db"));
const logger_1 = require("../middleware/logger");
// Middleware or check helper inside controller: ensure only ADMIN role can execute
function checkAdmin(req, res) {
    if (req.user?.role !== 'ADMIN') {
        res.status(403).json({ error: 'Only administrators can perform this action' });
        return false;
    }
    return true;
}
// List all users in system
async function listUsers(req, res) {
    if (!checkAdmin(req, res))
        return;
    try {
        const users = await db_1.default.user.findMany({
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
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
}
// Enable/disable user accounts
async function updateUserStatus(req, res) {
    if (!checkAdmin(req, res))
        return;
    try {
        const { id } = req.params;
        const { active } = req.body;
        if (active === undefined) {
            return res.status(400).json({ error: 'Active status is required' });
        }
        const updated = await db_1.default.user.update({
            where: { id },
            data: { active: !!active }
        });
        await (0, logger_1.logActivity)('Admin Action', `Toggled active status for user ${updated.email} to ${updated.active}`, req);
        return res.json({ success: true, user: updated });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
}
// Alter roles of users
async function updateUserRole(req, res) {
    if (!checkAdmin(req, res))
        return;
    try {
        const { id } = req.params;
        const { roleName } = req.body;
        if (!roleName) {
            return res.status(400).json({ error: 'Role name is required' });
        }
        let role = await db_1.default.role.findUnique({ where: { name: roleName } });
        if (!role) {
            role = await db_1.default.role.create({
                data: { name: roleName, description: `Custom role ${roleName}` }
            });
        }
        const updated = await db_1.default.user.update({
            where: { id },
            data: { roleId: role.id }
        });
        await (0, logger_1.logActivity)('Admin Action', `Updated role of user ${updated.email} to ${roleName}`, req);
        return res.json({ success: true, user: updated });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
}
// Delete user account
async function deleteUser(req, res) {
    if (!checkAdmin(req, res))
        return;
    try {
        const { id } = req.params;
        const user = await db_1.default.user.findUnique({ where: { id } });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        await db_1.default.user.delete({ where: { id } });
        await (0, logger_1.logActivity)('Admin Action', `Deleted user account ${user.email}`, req);
        return res.json({ success: true });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
}
