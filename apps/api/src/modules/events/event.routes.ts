
import { Router } from 'express';
import authMiddleware from '../../middlewares/auth.middleware.js';

import {
  createEvent,
  getMyEvents,
  getEvent,
  updateEvent,
  deleteEvent,
  getAvailableEvents,
  getAvailableEvent,
  publishEvent,
} from './event.controller.js';

const eventRouter = Router();

// All event routes require authentication
eventRouter.use(authMiddleware);

// Organiser routes
eventRouter.get('/available', getAvailableEvents);
eventRouter.get('/available/:id', getAvailableEvent);

// Customer routes
eventRouter.post('/', createEvent);
eventRouter.get('/', getMyEvents);
eventRouter.get('/:id', getEvent);
eventRouter.patch('/:id', updateEvent);
eventRouter.delete('/:id', deleteEvent);

// Publish a customer event for organisers
eventRouter.patch('/:id/publish', publishEvent);

export default eventRouter;
