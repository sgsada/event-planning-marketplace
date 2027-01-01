
import mongoose from 'mongoose';
import Booking from './booking.model.js';
import Quotation from '../quotations/quotation.model.js';
import Payment from '../payments/payment.model.js';
import Event from '../events/event.model.js';
import AppError from '../../utils/app-error.js';

export const createBookingFromQuotation = async (
  quotationId: string,
  customerId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(quotationId)) {
    throw new AppError('Invalid quotation ID', 400);
  }

  const quotation = await Quotation.findOne({
    _id: quotationId,
    customerId,
  });

  if (!quotation) {
    throw new AppError('Quotation not found', 404);
  }

  if (quotation.status !== 'accepted') {
    throw new AppError(
      'Only accepted quotations can be converted into bookings',
      400,
    );
  }

  if (quotation.validUntil.getTime() <= Date.now()) {
    throw new AppError('This quotation has expired', 400);
  }

  const existingBooking = await Booking.findOne({ quotationId });

  if (existingBooking) {
    return existingBooking;
  }

  return Booking.create({
    quotationId: quotation._id,
    ...(quotation.enquiryId
      ? { enquiryId: quotation.enquiryId }
      : {}),
    customerId: quotation.customerId,
    organizerId: quotation.organizerId,
    eventId: quotation.eventId,
    organizerServiceId: quotation.organizerServiceId,
    amount: quotation.totalAmount,
    currency: quotation.currency,
    status: 'pending-payment',
  });
};

export const cancelCustomerBooking = async (
  bookingId: string,
  customerId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw new AppError('Invalid booking ID', 400);
  }

  const session = await mongoose.startSession();

  try {
    let cancelledBooking: any = null;

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: bookingId,
        customerId,
      }).session(session);

      if (!booking) {
        throw new AppError('Booking not found', 404);
      }

      if (
        !['pending-payment', 'payment-failed'].includes(booking.status)
      ) {
        throw new AppError(
          'Only unpaid bookings can be cancelled',
          400,
        );
      }

      const payment = await Payment.findOne({
        bookingId: booking._id,
      }).session(session);

      // Allow an unpaid Razorpay order or a failed payment.
      // Never cancel an authorized or captured payment automatically.
      if (
        payment &&
        !['created', 'failed'].includes(payment.status)
      ) {
        throw new AppError(
          'This booking cannot be cancelled because its payment has been authorized or captured and requires reconciliation.',
          409,
        );
      }

      if (booking.quotationId) {
        // Legacy quotation booking.
        const quotation = await Quotation.findOne({
          _id: booking.quotationId,
          customerId,
        }).session(session);

        if (!quotation) {
          throw new AppError('Associated quotation not found', 404);
        }

        if (quotation.status !== 'accepted') {
          throw new AppError(
            'The associated quotation is no longer accepted',
            400,
          );
        }

        const updatedQuotation = await Quotation.findOneAndUpdate(
          {
            _id: booking.quotationId,
            customerId,
            status: 'accepted',
          },
          {
            $set: { status: 'cancelled' },
          },
          {
            new: true,
            session,
          },
        );

        if (!updatedQuotation) {
          throw new AppError(
            'Quotation could not be cancelled. No changes were saved.',
            409,
          );
        }
      } else {
        // Direct package booking: cancel its event as well.
        const event = await Event.findOne({
          _id: booking.eventId,
          customerId,
        }).session(session);

        if (event) {
          event.status = 'cancelled';
          event.visibility = 'private';
          await event.save({ session });
        }
      }

      const updatedBooking = await Booking.findOneAndUpdate(
        {
          _id: bookingId,
          customerId,
          status: { $in: ['pending-payment', 'payment-failed'] },
        },
        {
          $set: { status: 'cancelled' },
        },
        {
          new: true,
          session,
        },
      );

      if (!updatedBooking) {
        throw new AppError(
          'Booking could not be cancelled. Please refresh and try again.',
          409,
        );
      }

      cancelledBooking = updatedBooking;
    });

    return cancelledBooking;
  } finally {
    await session.endSession();
  }
};

export const getCustomerBookings = async (customerId: string) => {
  return Booking.find({ customerId })
    .populate('quotationId')
    .populate('organizerId', 'fullName email mobile')
    .populate(
      'eventId',
      'birthdayPersonName age eventDate eventTime theme guestCount venueAddress themeImageUrl status',
    )
    .populate('organizerServiceId', 'serviceName category')
    .sort({ createdAt: -1 });
};

export const getOrganizerBookings = async (organizerId: string) => {
  return Booking.find({ organizerId })
    .populate('quotationId')
    .populate('customerId', 'fullName email mobile')
    .populate(
      'eventId',
      'birthdayPersonName age eventDate eventTime theme guestCount venueAddress themeImageUrl status',
    )
    .populate('organizerServiceId', 'serviceName category')
    .sort({ createdAt: -1 });
};
