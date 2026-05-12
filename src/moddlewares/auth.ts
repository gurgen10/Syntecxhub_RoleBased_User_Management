import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';

interface JwtPayload {
    userId: string;
    role: 'admin' | 'user';
}

export interface AuthRequest extends Request {
    user?: { id: string; role: 'admin' | 'user' };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authorization token missing or invalid' });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        return res.status(500).json({ message: 'JWT_SECRET is not configured' });
    }

    try {
        const payload = jwt.verify(token, secret) as JwtPayload;
        const user = await User.findById(payload.userId).select('-password');

        if (!user || user.isBlocked) {
            return res.status(403).json({ message: 'Access denied' });
        }

        req.user = { id: payload.userId, role: payload.role };
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};

export const requireRole = (role: 'admin' | 'user') => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        if (req.user.role !== role) {
            return res.status(403).json({ message: 'Admin permissions required' });
        }

        next();
    };
};
