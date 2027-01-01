
import { randomBytes, createHash } from 'node:crypto';
import bcrypt from 'bcrypt';

import type { Request, Response, NextFunction } from 'express';

import { env } from '../../config/env.js';

import {
  registerUser,
  loginUser,
} from './auth.service.js';

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.validation.js';

import { sendPasswordResetEmail } from './email.service.js';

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

    const accessToken = generateAccessToken({
      userId: user.id,
      role: user.role,
    });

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

    // Do not reveal whether an email is registered.
    if (!user) {
      res.status(200).json({
        success: true,
        message:
          'If an account exists with this email, a password reset link will be sent.',
      });
      return;
    }

    // Generate a secure random token.
    const resetToken = randomBytes(32).toString('hex');

    // Store only the SHA-256 hash.
    const resetTokenHash = createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Token expires after 15 minutes.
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
      // Remove the token if the email could not be sent.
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

    // Hash the received token to compare with the database.
    const resetTokenHash = createHash('sha256')
      .update(validatedData.token)
      .digest('hex');

    // Find a user with a matching, unexpired reset token.
    const user = await User.findOne({
      passwordResetTokenHash: resetTokenHash,
      passwordResetExpires: {
        $gt: new Date(),
      },
    }).select('+passwordResetTokenHash +passwordResetExpires');

    if (!user) {
      throw new AppError(
        'Password reset link is invalid or has expired.',
        400,
      );
    }

    // Hash the new password using the existing bcrypt settings.
    user.password = await bcrypt.hash(
      validatedData.password,
      12,
    );

    // Clear reset token so it cannot be reused.
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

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
