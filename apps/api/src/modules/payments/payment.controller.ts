
import type { Request, Response, NextFunction } from 'express';
import AppError from '../../utils/app-error.js';

import {
  createPaymentOrder,
  verifyPayment,
  reconcileCapturedPayment,
  getOrganizerPayments,
} from './payment.service.js';

export const createMyPaymentOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Only customers can initiate payments.', 403);
    }

    const bookingId = String(req.body.bookingId ?? '');

    if (!/^[0-9a-fA-F]{24}$/.test(bookingId)) {
      throw new AppError('A valid booking ID is required.', 400);
    }

    const result = await createPaymentOrder(
      bookingId,
      req.user.userId,
    );

    res.status(201).json({
      success: true,
      message: 'Payment order created successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyMyPayment = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Only customers can verify payments.', 403);
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      typeof razorpay_order_id !== 'string' ||
      typeof razorpay_payment_id !== 'string' ||
      typeof razorpay_signature !== 'string' ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
      throw new AppError('Invalid payment verification details.', 400);
    }

    const result = await verifyPayment(req.user.userId, {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reconcile an existing captured Razorpay payment.
 * This does not create a new payment order.
 */
export const reconcileMyCapturedPayment = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Only customers can reconcile payments.', 403);
    }

    const paymentId = String(req.body.paymentId ?? '');

    if (!/^pay_[A-Za-z0-9]+$/.test(paymentId)) {
      throw new AppError('A valid Razorpay payment ID is required.', 400);
    }

    const result = await reconcileCapturedPayment(
      req.user.userId,
      paymentId,
    );

    res.status(200).json({
      success: true,
      message: 'Captured payment reconciled successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const getMyOrganizerPayments = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      throw new AppError('Only organisers can view these payments.', 403);
    }

    const payments = await getOrganizerPayments(req.user.userId);

    res.status(200).json({
      success: true,
      data: { payments },
    });
  } catch (error) {
    next(error);
  }
};
