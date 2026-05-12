import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

const createToken = (userId: string, role: 'admin' | 'user') => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not configured');
    }

    return jwt.sign({ userId, role }, secret, { expiresIn: '8h' });
};

export const register = async (req: Request, res: Response) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(409).json({ message: 'Email is already registered' });
    }

    const user = new User({ name, email, password });
    await user.save();

    const token = createToken(user.id, user.role);
    return res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch || user.isBlocked) {
        return res.status(401).json({ message: 'Invalid credentials or account blocked' });
    }

    const token = createToken(user.id, user.role);
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
};

export const getProfile = async (req: Request, res: Response) => {
    const authReq = req as any;

    if (!authReq.user?.id) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    const user = await User.findById(authReq.user.id).select('-password');
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    return res.json(user);
};
