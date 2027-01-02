
import type { Request, Response, NextFunction } from 'express';

import AppError from '../utils/app-error.js';
import { verifyAccessToken } from '../utils/jwt.js';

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

const getCookieToken = (req: Request): string | undefined => {
  // First try cookie-parser, if configured.
  const parsedToken = req.cookies?.accessToken;

  if (typeof parsedToken === 'string' && parsedToken.trim()) {
    return parsedToken.trim();
  }

  // Fallback: read the raw Cookie request header.
  const cookieHeader = req.headers.cookie;

  if (!cookieHeader) {
    return undefined;
  }

  const cookies = cookieHeader.split(';');

  for (const cookie of cookies) {
    const separatorIndex = cookie.indexOf('=');

    if (separatorIndex === -1) {
      continue;
    }

    const name = cookie.slice(0, separatorIndex).trim();
    const value = cookie.slice(separatorIndex + 1).trim();

    if (name === 'accessToken' && value) {
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }

  return undefined;
};

const authMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const authHeader = req.headers.authorization;

    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : undefined;

    const token = getCookieToken(req) || bearerToken;

    if (!token) {
      throw new AppError(
        'Authentication required. Please log in.',
        401,
      );
    }

    const decoded = verifyAccessToken(token);

    if (
      !decoded ||
      !decoded.userId ||
      !['customer', 'organizer'].includes(decoded.role)
    ) {
      throw new AppError(
        'Invalid or expired authentication token.',
        401,
      );
    }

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

    next(
      new AppError(
        'Invalid or expired authentication token. Please log in again.',
        401,
      ),
    );
  }
};

export default authMiddleware;
