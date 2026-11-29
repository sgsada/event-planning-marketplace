
import { Router } from 'express';
import authMiddleware from '../../middlewares/auth.middleware.js';

import {
  createProfile,
  getMyProfile,
  updateMyProfile,
} from './organizer.controller.js';

import {
  getPublicThemeGallery,
} from './organizer-gallery.controller.js';

import organizerGalleryRouter from './organizer-gallery.routes.js';

const organizerRouter = Router();

// PUBLIC ROUTE: Customer can view all active media for a birthday theme
organizerRouter.get('/gallery/theme/:theme', getPublicThemeGallery);

// Authentication for all remaining organizer routes
organizerRouter.use(authMiddleware);

// Organizer profile routes
organizerRouter.post('/profile', createProfile);
organizerRouter.get('/profile', getMyProfile);
organizerRouter.put('/profile', updateMyProfile);

// Organizer gallery routes
organizerRouter.use('/gallery', organizerGalleryRouter);

export default organizerRouter;
