import { Request, Response } from 'express';
import User from '../models/User';
import AuditLog from '../models/AuditLog';
import { AuthRequest } from '../moddlewares/auth';

const logAction = async (actorId: string, action: string, targetUserId: string, details?: string) => {
    await AuditLog.create({ actor: actorId, action, targetUser: targetUserId, details });
};

export const listUsers = async (_req: Request, res: Response) => {
    const users = await User.find().select('-password');
    return res.json(users);
};

export const blockUser = async (req: Request, res: Response) => {
    const { id } = req.params;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    const user = await User.findById(id);
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    user.isBlocked = true;
    await user.save();
    await logAction(authReq.user.id, 'block_user', user.id, `Blocked user ${user.email}`);

    return res.json({ message: 'User blocked successfully', user: { id: user.id, email: user.email, isBlocked: user.isBlocked } });
};

export const promoteUser = async (req: Request, res: Response) => {
    const { id } = req.params;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    const user = await User.findById(id);
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    user.role = 'admin';
    await user.save();
    await logAction(authReq.user.id, 'promote_user', user.id, `Promoted user ${user.email} to admin`);

    return res.json({ message: 'User promoted to admin', user: { id: user.id, email: user.email, role: user.role } });
};

export const demoteUser = async (req: Request, res: Response) => {
    const { id } = req.params;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    const user = await User.findById(id);
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    if (user.id === authReq.user.id) {
        return res.status(400).json({ message: 'Cannot demote yourself' });
    }

    user.role = 'user';
    await user.save();
    await logAction(authReq.user.id, 'demote_user', user.id, `Demoted user ${user.email} from admin`);

    return res.json({ message: 'User demoted to user', user: { id: user.id, email: user.email, role: user.role } });
};

export const unblockUser = async (req: Request, res: Response) => {
    const { id } = req.params;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    const user = await User.findById(id);
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    user.isBlocked = false;
    await user.save();
    await logAction(authReq.user.id, 'unblock_user', user.id, `Unblocked user ${user.email}`);

    return res.json({ message: 'User unblocked successfully', user: { id: user.id, email: user.email, isBlocked: user.isBlocked } });
};

export const getAuditLogs = async (_req: Request, res: Response) => {
    const logs = await AuditLog.find().sort({ createdAt: -1 });
    return res.json(logs);
};
