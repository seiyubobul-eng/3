import { Router } from 'express';
import multer from 'multer';
import * as os from 'os';
import { authMiddleware, optionalAuthMiddleware, adminMiddleware } from '../middleware/auth';
import { folderGate } from '../middleware/authorize';
import { login, logout, getSession, register } from '../controllers/auth';
import { listItems } from '../controllers/explorer';
import { uploadFiles, uploadChunk, renameFile, moveFile, deleteFile, previewFile, downloadFile } from '../controllers/file';
import { createShare, getShare, unlockShare } from '../controllers/share';
import { getSettings, updateSettings, getDashboardStats, getLogs, getTrash, restoreTrash, emptyTrashItem } from '../controllers/settings';
import { createFolder, unlockFolder, updateFolderPermissions, updateFolder, deleteFolder } from '../controllers/folders';
import { listUsers, updateUserStatus, updateUserRole, deleteUser } from '../controllers/admin';

const router = Router();
const upload = multer({ dest: os.tmpdir() });

// --- AUTHENTICATION ROUTES ---
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/logout', authMiddleware, logout);
router.get('/auth/session', authMiddleware, getSession);

// --- EXPLORER / FOLDER MANAGEMENT ---
router.get('/explorer/items', optionalAuthMiddleware, folderGate('read'), listItems);

// New Folder Endpoints (Admin Controlled / Permissions)
router.post('/folders', adminMiddleware, createFolder);
router.post('/folders/:id/unlock', optionalAuthMiddleware, unlockFolder);
router.patch('/folders/:id', adminMiddleware, updateFolder);
router.delete('/folders/:id', adminMiddleware, deleteFolder);
router.patch('/folders/:id/permissions', adminMiddleware, updateFolderPermissions);

// Deprecated folder paths fallback to align compatibility
router.post('/folder', adminMiddleware, createFolder);
router.patch('/folder/:id/rename', adminMiddleware, updateFolder);
router.patch('/folder/:id/move', adminMiddleware, updateFolder);
router.delete('/folder/:id', adminMiddleware, deleteFolder);

// --- FILE MANAGEMENT (Admin only) ---
router.post('/file/upload', adminMiddleware, upload.array('files'), uploadFiles);
router.post('/file/upload-chunk', adminMiddleware, upload.single('file'), uploadChunk);
router.patch('/file/:id/rename', adminMiddleware, renameFile);
router.patch('/file/:id/move', adminMiddleware, moveFile);
router.delete('/file/:id', adminMiddleware, deleteFile);

// --- PUBLIC FILE ACCESS (Supports sharing parameters & permissions checks) ---
router.get('/file/preview/:id', optionalAuthMiddleware, previewFile);
router.get('/file/download/:id', optionalAuthMiddleware, downloadFile);

// --- SHARING MANAGEMENT ---
router.post('/shares', adminMiddleware, createShare);
router.get('/shares/:hash', getShare);
router.post('/shares/:hash/unlock', unlockShare);

// --- GLOBAL SETTINGS & TRASH & LOGS (Admin Only) ---
router.get('/settings', getSettings);
router.put('/settings', adminMiddleware, updateSettings);
router.get('/settings/stats', adminMiddleware, getDashboardStats);
router.get('/settings/logs', adminMiddleware, getLogs);
router.get('/settings/trash', adminMiddleware, getTrash);
router.post('/settings/trash/:id/restore', adminMiddleware, restoreTrash);
router.delete('/settings/trash/:id', adminMiddleware, emptyTrashItem);

// --- ADMIN MANAGEMENT ROUTES ---
router.get('/admin/users', adminMiddleware, listUsers);
router.patch('/admin/users/:id/status', adminMiddleware, updateUserStatus);
router.patch('/admin/users/:id/role', adminMiddleware, updateUserRole);
router.delete('/admin/users/:id', adminMiddleware, deleteUser);


export default router;
