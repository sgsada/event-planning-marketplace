
import { Router } from 'express';

import {
  register,
  login,
  getMe,
  logout,
  forgotPassword,
  resetPassword,
  refreshSession,
} from './auth.controller.js';

import authMiddleware from '../../middlewares/auth.middleware.js';

const authRouter = Router();

// Test authentication routes
authRouter.get('/test', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authentication routes are working.',
  });
});

// Customer and organizer registration
authRouter.post('/register', register);

// Customer and organizer login
authRouter.post('/login', login);

// Refresh access and refresh tokens
// Do not add authMiddleware here.
authRouter.post('/refresh', refreshSession);

// Forgot password
authRouter.post('/forgot-password', forgotPassword);

// Reset password
authRouter.post('/reset-password', resetPassword);

// Logout
authRouter.post('/logout', logout);

// Get current authenticated user
authRouter.get('/me', authMiddleware, getMe);

export default authRouter;
