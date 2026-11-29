
import { Router } from 'express';
import authMiddleware from '../../middlewares/auth.middleware.js';

import {
  createMyBooking,
  getMyCustomerBookings,
  getMyOrganizerBookings,
  cancelMyBooking,
} from './booking.controller.js';

const bookingRouter = Router();

bookingRouter.use(authMiddleware);

bookingRouter.post('/', createMyBooking);

bookingRouter.get('/customer', getMyCustomerBookings);

bookingRouter.get('/organizer', getMyOrganizerBookings);

// Customer cancels an unpaid booking and its associated quotation.
bookingRouter.patch('/:id/cancel', cancelMyBooking);

export default bookingRouter;
