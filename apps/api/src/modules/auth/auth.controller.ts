import { env } from '../../config/env.js';
import type { Request, Response, NextFunction } from 'express';

import { registerUser, loginUser } from './auth.service.js';
import { registerSchema, loginSchema } from './auth.validation.js';

import { generateAccessToken } from '../../utils/jwt.js';
import { accessTokenCookieOptions } from '../../config/cookie.js';



import User from './user.model.js';
import AppError from '../../utils/app-error.js';

// Register customer or organizer
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validatedData = registerSchema.parse(req.body);

    const user = await registerUser(validatedData);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login customer or organizer
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const user = await loginUser(validatedData);

    // Generate JWT access token
    const accessToken = generateAccessToken({
      userId: user.id,
      role: user.role,
    });

    // Set JWT in HTTP-only cookie
    res.cookie(
      'accessToken',
      accessToken,
      accessTokenCookieOptions,
    );

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};


export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new Error('Authenticated user information is missing.');
    }

    const user = await User.findById(req.user.userId).select(
      '-password',
    );

    if (!user || user.status !== 'active') {
      throw new AppError('User account not found or inactive.', 401);
    }

    res.status(200).json({
      success: true,
      message: 'User profile retrieved successfully.',
      data: {
        user: {
          id: user._id.toString(),
          fullName: user.fullName,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          status: user.status,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Logout user


export const logout = (
  _req: Request,
  res: Response,
): void => {
  res.clearCookie('accessToken', {
    ...accessTokenCookieOptions,
    maxAge: undefined,
  });

  res.status(200).json({
    success: true,
    message: 'Logout successful.',
  });
};

