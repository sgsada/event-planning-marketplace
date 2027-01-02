
import { randomBytes, createHash } from 'node:crypto';
import bcrypt from 'bcrypt';

import type { Request, Response, NextFunction } from 'express';

import { env } from '../../config/env.js';

import {
  registerUser,
  loginUser,
  createRefreshSession,
  refreshUserSession,
  revokeRefreshSession,
} from './auth.service.js';

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.validation.js';

import { sendPasswordResetEmail } from './email.service.js';

import { generateAccessToken } from '../../utils/jwt.js';

import {
  accessTokenCookieOptions,
  refreshTokenCookieOptions,
} from '../../config/cookie.js';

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
      data: { user },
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

    const payload = {
      userId: user.id,
      role: user.role,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = await createRefreshSession(user.id);

    res.cookie('accessToken', accessToken, accessTokenCookieOptions);
    res.cookie('refreshToken', refreshToken, refreshTokenCookieOptions);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

// Refresh access and refresh tokens
export const refreshSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      throw new AppError(
        'Session expired. Please log in again.',
        401,
      );
    }

    const result = await refreshUserSession(refreshToken);

    res.cookie('accessToken', result.accessToken, accessTokenCookieOptions);
    res.cookie('refreshToken', result.refreshToken, refreshTokenCookieOptions);

    res.status(200).json({
      success: true,
      message: 'Session refreshed successfully.',
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Forgot password
export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validatedData = forgotPasswordSchema.parse(req.body);

    const user = await User.findOne({
      email: validatedData.email,
    }).select('+passwordResetTokenHash +passwordResetExpires');

    if (!user) {
      res.status(200).json({
        success: true,
        message:
          'If an account exists with this email, a password reset link will be sent.',
      });
      return;
    }

    const resetToken = randomBytes(32).toString('hex');

    const resetTokenHash = createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.passwordResetTokenHash = resetTokenHash;
    user.passwordResetExpires = new Date(
      Date.now() + 15 * 60 * 1000,
    );

    await user.save();

    const resetUrl =
      `${env.CLIENT_URL.replace(/\/$/, '')}` +
      `/reset-password?token=${resetToken}`;

    try {
      await sendPasswordResetEmail(user.email, resetUrl);
    } catch (emailError) {
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpires = undefined;
      await user.save();

      throw emailError;
    }

    res.status(200).json({
      success: true,
      message:
        'If an account exists with this email, a password reset link will be sent.',
    });
  } catch (error) {
    next(error);
  }
};

// Reset password
export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validatedData = resetPasswordSchema.parse(req.body);

    const resetTokenHash = createHash('sha256')
      .update(validatedData.token)
      .digest('hex');

    const user = await User.findOne({
      passwordResetTokenHash: resetTokenHash,
      passwordResetExpires: {
        $gt: new Date(),
      },
    }).select(
      '+passwordResetTokenHash +passwordResetExpires +refreshTokenHash +refreshTokenExpires',
    );

    if (!user) {
      throw new AppError(
        'Password reset link is invalid or has expired.',
        400,
      );
    }

    user.password = await bcrypt.hash(
      validatedData.password,
      12,
    );

    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;

    // Invalidate existing refresh sessions after password reset.
    user.refreshTokenHash = undefined;
    user.refreshTokenExpires = undefined;

    await user.save();

    res.clearCookie('accessToken', {
      ...accessTokenCookieOptions,
      maxAge: undefined,
    });

    res.clearCookie('refreshToken', {
      ...refreshTokenCookieOptions,
      maxAge: undefined,
    });

    res.status(200).json({
      success: true,
      message:
        'Password reset successful. You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

// Get current user
export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(
        'Authenticated user information is missing.',
        401,
      );
    }

    const user = await User.findById(req.user.userId).select('-password');

    if (!user || user.status !== 'active') {
      throw new AppError(
        'User account not found or inactive.',
        401,
      );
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
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await revokeRefreshSession(req.cookies?.refreshToken);

    res.clearCookie('accessToken', {
      ...accessTokenCookieOptions,
      maxAge: undefined,
    });

    res.clearCookie('refreshToken', {
      ...refreshTokenCookieOptions,
      maxAge: undefined,
    });

    res.status(200).json({
      success: true,
      message: 'Logout successful.',
    });
  } catch (error) {
    next(error);
  }
};
