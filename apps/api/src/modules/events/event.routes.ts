
import { Router } from 'express';
import authMiddleware from '../../middlewares/auth.middleware.js';
import {
  createEvent,
  getMyEvents,
  getEvent,
  updateEvent,
  deleteEvent,
} from './event.controller.js';

const eventRouter = Router();

// All event routes require authentication
eventRouter.use(authMiddleware);

// Create a birthday event
eventRouter.post('/', createEvent);

// Get all birthday events belonging to the logged-in customer
eventRouter.get('/', getMyEvents);

// Get one birthday event
eventRouter.get('/:id', getEvent);

// Update a birthday event
eventRouter.patch('/:id', updateEvent);

// Delete a draft birthday event
eventRouter.delete('/:id', deleteEvent);

export default eventRouter;
