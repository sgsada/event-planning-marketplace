
import { Router } from 'express';
import authMiddleware from '../../middlewares/auth.middleware.js';

import {
  createMyService,
  getMyServicesList,
  getMyService,
  updateMyService,
  deleteMyService,
  getPublicServicesList,
} from './organizer-service.controller.js';

const organizerServiceRouter = Router();

// Public: Customers can browse active services without logging in
organizerServiceRouter.get('/public', getPublicServicesList);

// All routes below require authentication
organizerServiceRouter.use(authMiddleware);

// Create a service
organizerServiceRouter.post('/', createMyService);

// Get services belonging to the logged-in organizer
organizerServiceRouter.get('/', getMyServicesList);

// Get one service
organizerServiceRouter.get('/:id', getMyService);

// Update a service
organizerServiceRouter.put('/:id', updateMyService);

// Delete a service
organizerServiceRouter.delete('/:id', deleteMyService);

export default organizerServiceRouter;
