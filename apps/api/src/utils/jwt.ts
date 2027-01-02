
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface JwtPayload {
  userId: string;
  role: 'customer' | 'organizer';
}

const validateJwtPayload = (
  decoded: string | jwt.JwtPayload,
): JwtPayload => {
  if (
    typeof decoded === 'string' ||
    typeof decoded.userId !== 'string' ||
    (decoded.role !== 'customer' &&
      decoded.role !== 'organizer')
  ) {
    throw new Error('Invalid authentication token.');
  }

  return {
    userId: decoded.userId,
    role: decoded.role,
  };
};

export const generateAccessToken = (
  payload: JwtPayload,
): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
};

export const verifyAccessToken = (
  token: string,
): JwtPayload => {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  return validateJwtPayload(decoded);
};

export const generateRefreshToken = (
  payload: JwtPayload,
): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
};

export const verifyRefreshToken = (
  token: string,
): JwtPayload => {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  return validateJwtPayload(decoded);
};
