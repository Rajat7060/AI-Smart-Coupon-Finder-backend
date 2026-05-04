import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from '../db';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, error: 'Email and password are required', code: 'MISSING_FIELDS' });
      return;
    }

    const existingUser = db.select().from(users).where(eq(users.email, email)).get();
    if (existingUser) {
      res.status(409).json({ success: false, error: 'Email already exists', code: 'EMAIL_EXISTS' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    
    const newUser = db.insert(users).values({
      email,
      passwordHash,
      createdAt: Date.now()
    }).returning().get();

    const token = jwt.sign({ id: newUser.id, email }, process.env.JWT_SECRET!, { expiresIn: '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({ success: true, user: { id: newUser.id, email } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message, code: 'SERVER_ERROR' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, error: 'Email and password are required', code: 'MISSING_FIELDS' });
      return;
    }

    const user = db.select().from(users).where(eq(users.email, email)).get();
    if (!user) {
      res.status(401).json({ success: false, error: 'Invalid credentials', code: 'INVALID_CREDENTIALS' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ success: false, error: 'Invalid credentials', code: 'INVALID_CREDENTIALS' });
      return;
    }

    const token = jwt.sign({ id: user.id, email }, process.env.JWT_SECRET!, { expiresIn: '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({ success: true, user: { id: user.id, email } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message, code: 'SERVER_ERROR' });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  res.clearCookie('token');
  res.json({ success: true });
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  // req.user is populated by authMiddleware
  res.json({ success: true, user: (req as any).user });
};
