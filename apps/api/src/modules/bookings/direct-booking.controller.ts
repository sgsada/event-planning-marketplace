
import type { Request, Response, NextFunction } from 'express';

import AppError from '../../utils/app-error.js';

import { createDirectBooking } from './direct-booking.service.js';
import { directBookingSchema } from './direct-booking.validation.js';

export const createMyDirectBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (req.user?.role !== 'customer') {
      throw new AppError(
        'Only customers can create direct bookings.',
        403,
      );
    }

    const input = directBookingSchema.parse(req.body);

    const booking = await createDirectBooking(
      req.user.userId,
      input,
    );

    return res.status(201).json({
      success: true,
      message: 'Your booking has been created. Please complete payment.',
      data: {
        booking,
      },
    });
  } catch (error) {
    next(error);
  }
};
