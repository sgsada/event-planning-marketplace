
import bcrypt from 'bcrypt';

import User from './user.model.js';
import AppError from '../../utils/app-error.js';
import type { RegisterInput } from './auth.validation.js';
import type { LoginInput } from './auth.validation.js';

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
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  };
};


export const loginUser = async (input: LoginInput) => {
  // Find user and explicitly include the password hash
  const user = await User.findOne({
    email: input.email,
  }).select('+password');

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  // Reject inactive or suspended accounts
  if (user.status !== 'active') {
    throw new AppError('Your account is not active.', 403);
  }

  // Compare submitted password with stored bcrypt hash
  const isPasswordValid = await bcrypt.compare(
    input.password,
    user.password,
  );

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  // Never return the password hash
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    status: user.status,
  };
};

