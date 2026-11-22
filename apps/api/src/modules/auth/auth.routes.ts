
import { Router } from 'express';

import { register, login, getMe, logout } from './auth.controller.js';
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
authRouter.post('/logout', logout);
authRouter.get('/me', authMiddleware, getMe);

export default authRouter;
