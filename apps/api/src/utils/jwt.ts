
import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';

export interface JwtPayload {
  userId: string;
  role: 'customer' | 'organizer';
}

export const generateAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: '15m',
  });
};

export const verifyAccessToken = (token: string): JwtPayload => {
  const decoded = jwt.verify(token, env.JWT_SECRET);

  if (
    typeof decoded === 'string' ||
    typeof decoded.userId !== 'string' ||
    (decoded.role !== 'customer' && decoded.role !== 'organizer')
  ) {
    throw new Error('Invalid authentication token.');
  }

  return {
    userId: decoded.userId,
    role: decoded.role,
  };
};
