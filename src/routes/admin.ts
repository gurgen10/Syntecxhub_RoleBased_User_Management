import { Router } from 'express';
import { authenticate, requireRole } from '../moddlewares/auth';
import { listUsers, blockUser, unblockUser, promoteUser, demoteUser, getAuditLogs } from '../controllers/adminController';

const router = Router();

// Protect all admin routes
router.use(authenticate, requireRole('admin'));

// User management
router.get('/users', listUsers);
router.patch('/users/:id/block', blockUser);
router.patch('/users/:id/unblock', unblockUser);
router.patch('/users/:id/promote', promoteUser);
router.patch('/users/:id/demote', demoteUser);

// Audit logs
router.get('/audit-logs', getAuditLogs);

export default router;
