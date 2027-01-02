import mongoose from 'mongoose';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';

import razorpay from './razorpay.client.js';
import { env } from '../../config/env.js';

import Booking from '../bookings/booking.model.js';
import Quotation from '../quotations/quotation.model.js';
import Payment from './payment.model.js';
import Commission from '../commissions/commission.model.js';
import Event from '../events/event.model.js';
import CustomerPackageCustomization from '../bookings/customer-package-customization.model.js';

import AppError from '../../utils/app-error.js';

const COMMISSION_RATE_BPS = 1500;

interface VerifyPaymentInput {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface CapturedPaymentInput {
  orderId: string;
  paymentId: string;
  amount: number;
  currency: string;
}

interface CommissionResult {
  grossAmount: number;
  commissionRateBps: number;
  commissionAmount: number;
  organizerAmount: number;
  currency: string;
}

interface CapturedPaymentResult {
  payment: NonNullable<Awaited<ReturnType<typeof Payment.findOne>>>;
  commission: CommissionResult | null;
  reconciliationRequired?: boolean;
}

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  (error as { code?: number }).code === 11000;

const getPaymentOrderResponse = (payment: {
  _id: mongoose.Types.ObjectId;
  gatewayOrderId: string;
  amount: number;
  currency: string;
}) => ({
  paymentId: payment._id,
  orderId: payment.gatewayOrderId,
  amount: payment.amount,
  currency: payment.currency,
  keyId: env.RAZORPAY_KEY_ID,
});

/**
 * Create or reuse a Razorpay payment order.
 *
 * The unique Payment.bookingId index ensures only one payment
 * record can exist for a booking.
 *
 * Failed payment retries update the existing payment record.
 * Concurrent retry requests use a conditional update so only
 * one newly created Razorpay order becomes active.
 */
export const createPaymentOrder = async (
  bookingId: string,
  customerId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw new AppError('Invalid booking ID.', 400);
  }

  const booking = await Booking.findOne({
    _id: bookingId,
    customerId,
  });

  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  const capturedPayment = await Payment.findOne({
    bookingId: booking._id,
    status: 'captured',
  });

  if (capturedPayment) {
    throw new AppError(
      'Payment has already been completed for this booking. You will not be charged again.',
      409,
    );
  }

  if (
    booking.status !== 'pending-payment' &&
    booking.status !== 'payment-failed'
  ) {
    throw new AppError(
      'This booking is not awaiting payment.',
      400,
    );
  }

  // Validate quotation or direct customised-package booking.
  if (booking.quotationId) {
    const quotation = await Quotation.findOne({
      _id: booking.quotationId,
      customerId,
      status: 'accepted',
    });

    if (!quotation) {
      throw new AppError(
        'The accepted quotation for this booking was not found.',
        409,
      );
    }
  } else {
    if (!booking.customizationId) {
      throw new AppError(
        'This booking is not linked to a valid quotation or customised package.',
        409,
      );
    }

    const customization = await CustomerPackageCustomization.findOne({
      _id: booking.customizationId,
      customerId,
    });

    if (!customization) {
      throw new AppError(
        'The customised package associated with this booking was not found.',
        404,
      );
    }

    if (
      Math.round(Number(customization.packagePrice) * 100) !==
      Math.round(Number(booking.amount) * 100)
    ) {
      throw new AppError(
        'The booking amount does not match the saved package price.',
        409,
      );
    }

    const event = await Event.findOne({
      _id: booking.eventId,
      customerId,
    });

    if (!event) {
      throw new AppError(
        'The event associated with this booking was not found.',
        404,
      );
    }

    if (
      event.status === 'cancelled' ||
      event.status === 'completed'
    ) {
      throw new AppError(
        'Payment cannot be started for this event.',
        409,
      );
    }
  }

  const existingPayment = await Payment.findOne({
    bookingId: booking._id,
  });

  // Recheck the current database state before reusing an order.
  if (existingPayment) {
    const latestPayment = await Payment.findById(
      existingPayment._id,
    );

    if (!latestPayment) {
      throw new AppError(
        'The payment record could not be found. Please try again.',
        409,
      );
    }

    if (latestPayment.status === 'captured') {
      throw new AppError(
        'Payment has already been completed for this booking. You will not be charged again.',
        409,
      );
    }

    if (latestPayment.status === 'created') {
      return getPaymentOrderResponse(latestPayment);
    }

    if (latestPayment.status === 'authorized') {
      throw new AppError(
        'A payment for this booking is already being processed.',
        409,
      );
    }

    if (
      latestPayment.status !== 'failed' &&
      latestPayment.status !== 'refunded'
    ) {
      throw new AppError(
        'This payment cannot be retried.',
        409,
      );
    }

    if (latestPayment.status === 'refunded') {
      throw new AppError(
        'This payment has been refunded. Please contact the organiser before making another payment.',
        409,
      );
    }
  }

  const amountInPaise = Math.round(Number(booking.amount) * 100);

  if (!Number.isSafeInteger(amountInPaise) || amountInPaise < 100) {
    throw new AppError(
      'The booking amount must be at least ₹1.',
      400,
    );
  }

  const receipt = `b_${booking._id.toString()}_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;

  // Create the Razorpay order.
  const order = await razorpay.orders.create({
    amount: amountInPaise,
    currency: booking.currency,
    receipt,
    notes: {
      bookingId: booking._id.toString(),
      customerId,
      bookingType: booking.quotationId
        ? 'quotation'
        : 'direct-package',
    },
  });

  // Recheck the booking before saving the payment order.
  const latestBooking = await Booking.findOne({
    _id: booking._id,
    customerId,
    status: {
      $in: ['pending-payment', 'payment-failed'],
    },
  });

  if (!latestBooking) {
    throw new AppError(
      'This booking was cancelled or is no longer awaiting payment.',
      409,
    );
  }

  // Check whether another request completed payment meanwhile.
  const latestCapturedPayment = await Payment.findOne({
    bookingId: booking._id,
    status: 'captured',
  });

  if (latestCapturedPayment) {
    throw new AppError(
      'Payment has already been completed for this booking.',
      409,
    );
  }

  let payment;

  if (existingPayment) {
    /*
     * Only one concurrent retry can change the payment from
     * failed to created. Other requests will receive the
     * payment record created by the winning request.
     */
    payment = await Payment.findOneAndUpdate(
      {
        _id: existingPayment._id,
        bookingId: booking._id,
        status: 'failed',
      },
      {
        $set: {
          gatewayOrderId: order.id,
          receipt,
          amount: amountInPaise,
          currency: booking.currency,
          status: 'created',
        },
        $unset: {
          gatewayPaymentId: 1,
          paidAt: 1,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!payment) {
      const winningPayment = await Payment.findOne({
        bookingId: booking._id,
      });

      if (!winningPayment) {
        throw new AppError(
          'The payment could not be saved. Please try again.',
          409,
        );
      }

      if (winningPayment.status === 'captured') {
        throw new AppError(
          'Payment has already been completed for this booking.',
          409,
        );
      }

      if (winningPayment.status === 'created') {
        return getPaymentOrderResponse(winningPayment);
      }

      throw new AppError(
        'Another payment request is being processed. Please try again.',
        409,
      );
    }
  } else {
    try {
      payment = await Payment.create({
        bookingId: booking._id,
        ...(booking.quotationId
          ? { quotationId: booking.quotationId }
          : {}),
        customerId: booking.customerId,
        organizerId: booking.organizerId,
        gateway: 'razorpay',
        gatewayOrderId: order.id,
        amount: amountInPaise,
        currency: booking.currency,
        status: 'created',
        receipt,
      });
    } catch (error) {
      /*
       * Another simultaneous request may have inserted the
       * payment record first. Reuse that payment order.
       */
      if (!isDuplicateKeyError(error)) {
        throw error;
      }

      const winningPayment = await Payment.findOne({
        bookingId: booking._id,
      });

      if (!winningPayment) {
        throw new AppError(
          'Another payment request was detected. Please try again.',
          409,
        );
      }

      if (winningPayment.status === 'captured') {
        throw new AppError(
          'Payment has already been completed for this booking.',
          409,
        );
      }

      if (winningPayment.status === 'created') {
        return getPaymentOrderResponse(winningPayment);
      }

      throw new AppError(
        'Another payment request is being processed. Please try again.',
        409,
      );
    }
  }

  // Restore the booking to pending-payment after a failed retry.
  if (latestBooking.status === 'payment-failed') {
    latestBooking.status = 'pending-payment';
    await latestBooking.save();
  }

  return {
    paymentId: payment._id,
    orderId: payment.gatewayOrderId,
    amount: payment.amount,
    currency: payment.currency,
    keyId: env.RAZORPAY_KEY_ID,
  };
};

/**
 * Complete a captured payment.
 *
 * If the booking was cancelled before payment capture:
 * - Record the captured payment.
 * - Do not confirm the booking.
 * - Do not publish the event.
 * - Return reconciliationRequired.
 */
const completeCapturedPayment = async ({
  orderId,
  paymentId,
  amount,
  currency,
}: CapturedPaymentInput): Promise<CapturedPaymentResult> => {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(
      async (): Promise<CapturedPaymentResult> => {
        const payment = await Payment.findOne({
          gatewayOrderId: orderId,
        }).session(session);

        if (!payment) {
          throw new AppError(
            'Payment record not found.',
            404,
          );
        }

        if (
          payment.amount !== amount ||
          payment.currency !== currency
        ) {
          throw new AppError(
            'Payment details do not match the order.',
            400,
          );
        }

        if (
          payment.status === 'captured' &&
          payment.gatewayPaymentId &&
          payment.gatewayPaymentId !== paymentId
        ) {
          throw new AppError(
            'Payment ID does not match the recorded payment.',
            400,
          );
        }

        if (
          payment.status !== 'created' &&
          payment.status !== 'authorized' &&
          payment.status !== 'captured'
        ) {
          throw new AppError(
            'This payment cannot be completed.',
            400,
          );
        }

        const booking = await Booking.findById(
          payment.bookingId,
        ).session(session);

        if (!booking) {
          throw new AppError(
            'Related booking was not found.',
            404,
          );
        }

        // Never reactivate a cancelled booking.
        if (booking.status === 'cancelled') {
          payment.gatewayPaymentId = paymentId;
          payment.status = 'captured';

          if (!payment.paidAt) {
            payment.paidAt = new Date();
          }

          await payment.save({ session });

          return {
            payment,
            commission: null,
            reconciliationRequired: true,
          };
        }

        if (
          booking.status !== 'pending-payment' &&
          booking.status !== 'payment-failed' &&
          booking.status !== 'confirmed'
        ) {
          throw new AppError(
            'The payment was captured, but this booking cannot be automatically confirmed.',
            409,
          );
        }

        let quotation = null;
        let isDirectPackageBooking = false;

        if (payment.quotationId || booking.quotationId) {
          if (
            !payment.quotationId ||
            !booking.quotationId ||
            payment.quotationId.toString() !==
              booking.quotationId.toString()
          ) {
            throw new AppError(
              'Payment and booking quotation details do not match.',
              409,
            );
          }

          quotation = await Quotation.findOne({
            _id: payment.quotationId,
            customerId: payment.customerId,
          }).session(session);

          if (!quotation) {
            throw new AppError(
              'The quotation associated with this payment was not found.',
              404,
            );
          }

          if (
            quotation.status !== 'accepted' &&
            quotation.status !== 'completed'
          ) {
            throw new AppError(
              'The quotation is not in a confirmable state.',
              409,
            );
          }
        } else {
          isDirectPackageBooking = true;

          if (!booking.customizationId) {
            throw new AppError(
              'The customised package associated with this booking was not found.',
              404,
            );
          }

          const customization =
            await CustomerPackageCustomization.findOne({
              _id: booking.customizationId,
              customerId: payment.customerId,
            }).session(session);

          if (!customization) {
            throw new AppError(
              'The saved customised package could not be found.',
              404,
            );
          }

          if (
            Math.round(Number(customization.packagePrice) * 100) !==
            payment.amount
          ) {
            throw new AppError(
              'The captured payment does not match the customised package price.',
              409,
            );
          }

          const event = await Event.findOne({
            _id: booking.eventId,
            customerId: payment.customerId,
          }).session(session);

          if (!event) {
            throw new AppError(
              'The event associated with this payment was not found.',
              404,
            );
          }

          if (
            event.status === 'cancelled' ||
            event.status === 'completed'
          ) {
            payment.gatewayPaymentId = paymentId;
            payment.status = 'captured';

            if (!payment.paidAt) {
              payment.paidAt = new Date();
            }

            await payment.save({ session });

            return {
              payment,
              commission: null,
              reconciliationRequired: true,
            };
          }

          event.status = 'confirmed';
          event.visibility = 'public';

          await event.save({ session });
        }

        payment.gatewayPaymentId = paymentId;
        payment.status = 'captured';

        if (!payment.paidAt) {
          payment.paidAt = new Date();
        }

        await payment.save({ session });

        if (booking.status !== 'confirmed') {
          booking.status = 'confirmed';
          await booking.save({ session });
        }

        if (quotation && quotation.status !== 'completed') {
          quotation.status = 'completed';
          await quotation.save({ session });
        }

        let commission: CommissionResult | null = null;

        // Direct package bookings do not have marketplace commission.
        if (!isDirectPackageBooking) {
          const grossAmount = payment.amount;

          const commissionAmount = Math.round(
            (grossAmount * COMMISSION_RATE_BPS) / 10000,
          );

          const organizerAmount = grossAmount - commissionAmount;

          await Commission.findOneAndUpdate(
            { bookingId: payment.bookingId },
            {
              $setOnInsert: {
                bookingId: payment.bookingId,
                paymentId: payment._id,
                customerId: payment.customerId,
                organizerId: payment.organizerId,
                grossAmount,
                commissionRateBps: COMMISSION_RATE_BPS,
                commissionAmount,
                organizerAmount,
                currency: payment.currency,
                status: 'pending',
              },
            },
            {
              upsert: true,
              new: true,
              session,
            },
          );

          commission = {
            grossAmount,
            commissionRateBps: COMMISSION_RATE_BPS,
            commissionAmount,
            organizerAmount,
            currency: payment.currency,
          };
        }

        return {
          payment,
          commission,
        };
      },
    );

    if (!result) {
      throw new AppError(
        'Payment processing could not be completed.',
        500,
      );
    }

    return result;
  } finally {
    await session.endSession();
  }
};

/**
 * Verify Razorpay signature and confirm captured payment.
 */
export const verifyPayment = async (
  customerId: string,
  data: VerifyPaymentInput,
) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = data;

  const payment = await Payment.findOne({
    gatewayOrderId: razorpay_order_id,
    customerId,
  });

  if (!payment) {
    throw new AppError(
      'Payment record not found.',
      404,
    );
  }

  const expectedSignature = createHmac(
    'sha256',
    env.RAZORPAY_KEY_SECRET,
  )
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const expectedBuffer = Buffer.from(
    expectedSignature,
    'hex',
  );

  const receivedBuffer = Buffer.from(
    razorpay_signature,
    'hex',
  );

  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    throw new AppError(
      'Payment signature verification failed.',
      400,
    );
  }

  const razorpayPayment = await razorpay.payments.fetch(
    razorpay_payment_id,
  );

  if (
    String(razorpayPayment.order_id) !== razorpay_order_id ||
    Number(razorpayPayment.amount) !== payment.amount ||
    String(razorpayPayment.currency) !== payment.currency
  ) {
    throw new AppError(
      'Payment details do not match the order.',
      400,
    );
  }

  if (razorpayPayment.status !== 'captured') {
    throw new AppError(
      'Payment has not been captured yet. Please try again shortly.',
      400,
    );
  }

  const result = await completeCapturedPayment({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    amount: Number(razorpayPayment.amount),
    currency: String(razorpayPayment.currency),
  });

  if (result.reconciliationRequired) {
    return {
      success: false,
      reconciliationRequired: true,
      message:
        'Payment was captured after the booking or event was cancelled. The booking remains cancelled. Please contact support for payment reconciliation or refund.',
      payment: result.payment,
      commission: null,
    };
  }

  return {
    success: true,
    message: result.commission
      ? 'Payment verified, booking confirmed, and quotation completed.'
      : 'Payment verified. Your booking is confirmed and your event is published.',
    payment: result.payment,
    commission: result.commission,
  };
};

/**
 * Process verified Razorpay webhooks.
 */
export const processRazorpayWebhook = async (
  rawBody: Buffer,
  signature: string,
) => {
  const expectedSignature = createHmac(
    'sha256',
    env.RAZORPAY_WEBHOOK_SECRET,
  )
    .update(rawBody)
    .digest('hex');

  const expectedBuffer = Buffer.from(
    expectedSignature,
    'hex',
  );

  const receivedBuffer = Buffer.from(
    signature,
    'hex',
  );

  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    throw new AppError(
      'Invalid Razorpay webhook signature.',
      400,
    );
  }

  let payload: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          currency?: string;
        };
      };
    };
  };

  try {
    payload = JSON.parse(rawBody.toString('utf8'));
  } catch {
    throw new AppError(
      'Invalid webhook payload.',
      400,
    );
  }

  const event = payload.event;
  const gatewayPayment = payload.payload?.payment?.entity;

  if (
    !gatewayPayment?.id ||
    !gatewayPayment.order_id ||
    typeof gatewayPayment.amount !== 'number' ||
    !gatewayPayment.currency
  ) {
    throw new AppError(
      'Incomplete Razorpay webhook payment details.',
      400,
    );
  }

  const payment = await Payment.findOne({
    gatewayOrderId: gatewayPayment.order_id,
  });

  if (!payment) {
    throw new AppError(
      'Payment record not found for this webhook.',
      404,
    );
  }

  if (
    payment.amount !== gatewayPayment.amount ||
    payment.currency !== gatewayPayment.currency
  ) {
    throw new AppError(
      'Webhook payment details do not match.',
      400,
    );
  }

  if (event === 'payment.failed') {
    if (
      payment.status === 'created' ||
      payment.status === 'authorized'
    ) {
      payment.status = 'failed';
      payment.gatewayPaymentId = gatewayPayment.id;

      await payment.save();

      await Booking.updateOne(
        {
          _id: payment.bookingId,
          status: 'pending-payment',
        },
        {
          $set: {
            status: 'payment-failed',
          },
        },
      );
    }

    return {
      received: true,
      event,
    };
  }

  if (event !== 'payment.captured') {
    return {
      received: true,
      ignored: true,
      event,
    };
  }

  const result = await completeCapturedPayment({
    orderId: gatewayPayment.order_id,
    paymentId: gatewayPayment.id,
    amount: gatewayPayment.amount,
    currency: gatewayPayment.currency,
  });

  return {
    received: true,
    event,
    ...(result.reconciliationRequired
      ? { reconciliationRequired: true }
      : {}),
  };
};

/**
 * Reconcile an existing captured Razorpay payment.
 */
export const reconcileCapturedPayment = async (
  customerId: string,
  paymentId: string,
) => {
  if (!paymentId || !paymentId.startsWith('pay_')) {
    throw new AppError(
      'Invalid Razorpay payment ID.',
      400,
    );
  }

  const razorpayPayment = await razorpay.payments.fetch(
    paymentId,
  );

  if (razorpayPayment.status !== 'captured') {
    throw new AppError(
      'Razorpay has not confirmed this payment as captured.',
      409,
    );
  }

  const orderId = String(
    razorpayPayment.order_id ?? '',
  );

  if (!orderId) {
    throw new AppError(
      'Razorpay payment has no associated order.',
      400,
    );
  }

  const payment = await Payment.findOne({
    gatewayOrderId: orderId,
    customerId,
  });

  if (!payment) {
    throw new AppError(
      'Matching customer payment record not found.',
      404,
    );
  }

  if (
    Number(razorpayPayment.amount) !== payment.amount ||
    String(razorpayPayment.currency) !== payment.currency
  ) {
    throw new AppError(
      'Payment amount or currency does not match.',
      400,
    );
  }

  return completeCapturedPayment({
    orderId,
    paymentId: String(razorpayPayment.id),
    amount: Number(razorpayPayment.amount),
    currency: String(razorpayPayment.currency),
  });
};

/**
 * Get organiser payment history and commission details.
 */
export const getOrganizerPayments = async (
  organizerId: string,
) => {
  const payments = await Payment.find({ organizerId })
    .sort({ createdAt: -1 })
    .lean();

  const commissions = await Commission.find({
    organizerId,
  }).lean();

  const commissionByBookingId = new Map(
    commissions.map((commission) => [
      commission.bookingId.toString(),
      commission,
    ]),
  );

  return payments.map((payment) => ({
    ...payment,
    commission:
      commissionByBookingId.get(
        payment.bookingId.toString(),
      ) ?? null,
  }));
};