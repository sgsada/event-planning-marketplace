
import type { Request, Response, NextFunction } from 'express';
import AppError from '../../utils/app-error.js';

import {
  createBookingFromQuotation,
  getCustomerBookings,
  getOrganizerBookings,
  cancelCustomerBooking,
} from './booking.service.js';

export const createMyBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (req.user?.role !== 'customer') {
      throw new AppError('Only customers can create bookings', 403);
    }

    const booking = await createBookingFromQuotation(
      String(req.body.quotationId ?? ''),
      req.user.userId,
    );

    return res.status(201).json({
      success: true,
      message: 'Booking created successfully. Payment is pending.',
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyCustomerBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (req.user?.role !== 'customer') {
      throw new AppError('Only customers can access these bookings', 403);
    }

    const bookings = await getCustomerBookings(req.user.userId);

    return res.status(200).json({
      success: true,
      data: { bookings },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrganizerBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (req.user?.role !== 'organizer') {
      throw new AppError('Only organizers can access these bookings', 403);
    }

    const bookings = await getOrganizerBookings(req.user.userId);

    return res.status(200).json({
      success: true,
      data: { bookings },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Customer cancels an unpaid booking.
 * The associated accepted quotation is cancelled too.
 */
export const cancelMyBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (req.user?.role !== 'customer') {
      throw new AppError('Only customers can cancel bookings', 403);
    }

const bookingId = String(req.params.id ?? '');

const booking = await cancelCustomerBooking(
  bookingId,
  req.user.userId,
);

    return res.status(200).json({
      success: true,
      message: 'Booking and associated quotation cancelled successfully.',
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};
