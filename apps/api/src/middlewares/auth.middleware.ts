
import type { Request, Response, NextFunction } from 'express';

import AppError from '../utils/app-error.js';
import { verifyAccessToken } from '../utils/jwt.js';

// Extend Express Request with authenticated user information
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: 'customer' | 'organizer';
      };
    }
  }
}

const authMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      throw new AppError('Authentication required. Please log in.', 401);
    }

    const decoded = verifyAccessToken(token);

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    next(new AppError('Invalid or expired authentication token.', 401));
  }
};

export default authMiddleware;
