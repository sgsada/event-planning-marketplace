
import bcrypt from 'bcrypt';
import { createHash } from 'node:crypto';

import User from './user.model.js';
import AppError from '../../utils/app-error.js';

import type { RegisterInput, LoginInput } from './auth.validation.js';

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../../utils/jwt.js';

const IDLE_TIMEOUT_MS = 5 * 60 * 1000;

const hashRefreshToken = (token: string): string => {
  return createHash('sha256').update(token).digest('hex');
};

const getPublicUser = (user: {
  _id: unknown;
  fullName: string;
  email: string;
  mobile: string;
  role: 'customer' | 'organizer';
  status: 'active' | 'inactive' | 'suspended';
}) => ({
  id: String(user._id),
  fullName: user.fullName,
  email: user.email,
  mobile: user.mobile,
  role: user.role,
  status: user.status,
});

// Register customer or organiser
export const registerUser = async (input: RegisterInput) => {
  const existingUser = await User.findOne({
    email: input.email,
  });

  if (existingUser) {
    throw new AppError('Email is already registered.', 409);
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);

  const user = await User.create({
    fullName: input.fullName,
    email: input.email,
    mobile: input.mobile,
    password: hashedPassword,
    role: input.role,
  });

  return {
    ...getPublicUser(user),
    createdAt: user.createdAt,
  };
};

// Login
export const loginUser = async (input: LoginInput) => {
  const user = await User.findOne({
    email: input.email,
  }).select('+password');

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (user.status !== 'active') {
    throw new AppError('Your account is not active.', 403);
  }

  const isPasswordValid = await bcrypt.compare(
    input.password,
    user.password,
  );

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  return getPublicUser(user);
};

// Create a refresh session after successful login
export const createRefreshSession = async (userId: string) => {
  const user = await User.findById(userId);

  if (!user || user.status !== 'active') {
    throw new AppError('Your account is not active.', 403);
  }

  const payload = {
    userId: user._id.toString(),
    role: user.role,
  };

  const refreshToken = generateRefreshToken(payload);

  user.refreshTokenHash = hashRefreshToken(refreshToken);
  user.refreshTokenExpires = new Date(
    Date.now() + IDLE_TIMEOUT_MS,
  );

  await user.save();

  return refreshToken;
};

// Validate and atomically rotate the refresh token
export const refreshUserSession = async (refreshToken: string) => {
  if (!refreshToken) {
    throw new AppError('Session expired. Please log in again.', 401);
  }

  let payload;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError('Session expired. Please log in again.', 401);
  }

  const submittedHash = hashRefreshToken(refreshToken);
  const now = new Date();

  // Generate replacement tokens.
  const newRefreshToken = generateRefreshToken({
    userId: payload.userId,
    role: payload.role,
  });

  const newAccessToken = generateAccessToken({
    userId: payload.userId,
    role: payload.role,
  });

  // Atomic update: the old token must still be current and unexpired.
  const user = await User.findOneAndUpdate(
    {
      _id: payload.userId,
      role: payload.role,
      status: 'active',
      refreshTokenHash: submittedHash,
      refreshTokenExpires: { $gt: now },
    },
    {
      $set: {
        refreshTokenHash: hashRefreshToken(newRefreshToken),
        refreshTokenExpires: new Date(
          Date.now() + IDLE_TIMEOUT_MS,
        ),
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!user) {
    throw new AppError('Session expired. Please log in again.', 401);
  }

  return {
    user: getPublicUser(user),
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

// Revoke the current refresh session during logout
export const revokeRefreshSession = async (refreshToken?: string) => {
  if (!refreshToken) {
    return;
  }

  await User.updateOne(
    {
      refreshTokenHash: hashRefreshToken(refreshToken),
    },
    {
      $unset: {
        refreshTokenHash: 1,
        refreshTokenExpires: 1,
      },
    },
  );
};
