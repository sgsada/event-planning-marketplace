
import { Router } from 'express';

import authMiddleware from '../../middlewares/auth.middleware.js';

import {
  createMyBooking,
  getMyCustomerBookings,
  getMyOrganizerBookings,
  cancelMyBooking,
} from './booking.controller.js';

import {
  saveMyPackageCustomization,
  getMyPackageCustomization,
} from './customer-package-customization.controller.js';

import {
  createMyDirectBooking,
} from './direct-booking.controller.js';

const bookingRouter = Router();

bookingRouter.use(authMiddleware);

bookingRouter.post('/', createMyBooking);

bookingRouter.post('/direct', createMyDirectBooking);

bookingRouter.get('/customer', getMyCustomerBookings);

bookingRouter.get('/organizer', getMyOrganizerBookings);

bookingRouter.post(
  '/customised-packages',
  saveMyPackageCustomization,
);

bookingRouter.get(
  '/customised-packages/:id',
  getMyPackageCustomization,
);

bookingRouter.patch('/:id/cancel', cancelMyBooking);

export default bookingRouter;
