import mongoose from 'mongoose';

import Booking from './booking.model.js';
import CustomerPackageCustomization from './customer-package-customization.model.js';
import Event from '../events/event.model.js';
import Organizer from '../organizers/organizer.model.js';
import Payment, { type PaymentStatus } from '../payments/payment.model.js';

import AppError from '../../utils/app-error.js';
import type { DirectBookingInput } from './direct-booking.validation.js';

const normalizeText = (value?: string | null): string =>
  (value || '').trim().replace(/\s+/g, ' ').toLowerCase();

const getEventDate = (value?: Date | string | null): string => {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return date.toISOString().slice(0, 10);
};

interface MatchingEvent {
  _id: mongoose.Types.ObjectId;
  birthdayPersonName?: string;
  eventDate?: Date | string;
  venueAddress?: string;
}

interface BookingResult {
  booking: Record<string, unknown>;
  alreadyBooked: boolean;
  alreadyPaid: boolean;
  paymentStatus: PaymentStatus | 'not-created';
  message: string;
}

const buildBookingResult = (
  booking: mongoose.Document,
  alreadyBooked: boolean,
  alreadyPaid: boolean,
  paymentStatus: PaymentStatus | 'not-created',
  message: string,
): BookingResult => ({
  booking: booking.toObject() as Record<string, unknown>,
  alreadyBooked,
  alreadyPaid,
  paymentStatus,
  message,
});

export const createDirectBooking = async (
  customerId: string,
  input: DirectBookingInput,
): Promise<BookingResult> => {
  if (
    !mongoose.Types.ObjectId.isValid(customerId) ||
    !mongoose.Types.ObjectId.isValid(input.customizationId) ||
    !mongoose.Types.ObjectId.isValid(input.eventId)
  ) {
    throw new AppError('Invalid booking details.', 400);
  }

  const customization = await CustomerPackageCustomization.findOne({
    _id: input.customizationId,
    customerId,
  });

  if (!customization) {
    throw new AppError('Customised package not found.', 404);
  }

  if (
    !Number.isFinite(customization.packagePrice) ||
    customization.packagePrice <= 0
  ) {
    throw new AppError(
      'The customised package has an invalid price.',
      400,
    );
  }

  const event = await Event.findOne({
    _id: input.eventId,
    customerId,
  });

  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  if (
    event.status === 'cancelled' ||
    event.status === 'completed'
  ) {
    throw new AppError('This event cannot be booked.', 400);
  }

  if (
    !event.eventDate ||
    !event.eventTime ||
    !event.venueAddress?.trim() ||
    !event.theme?.trim()
  ) {
    throw new AppError(
      'Please complete the event date, time, venue and theme before booking.',
      400,
    );
  }

  const organizer = await Organizer.findById(
    customization.organizerId,
  ).select('userId');

  if (!organizer?.userId) {
    throw new AppError(
      'The organiser associated with this package was not found.',
      404,
    );
  }

  const personName = normalizeText(event.birthdayPersonName);
  const eventDate = getEventDate(event.eventDate);
  const venueAddress = normalizeText(event.venueAddress);

  if (!personName || !eventDate || !venueAddress) {
    throw new AppError(
      'The event person, date and location are required for booking.',
      400,
    );
  }

  // Find bookings for the same original gallery package.
  // Different packages for the same event remain separate bookings.
  const existingBookings = await Booking.find({
    customerId,
    galleryPackageId: customization.galleryPackageId,
  }).populate<{ eventId: MatchingEvent | null }>('eventId');

  for (const existingBooking of existingBookings) {
    const existingEvent = existingBooking.eventId;

    if (!existingEvent) continue;

    const samePerson =
      normalizeText(existingEvent.birthdayPersonName) === personName;

    const sameDate =
      getEventDate(existingEvent.eventDate) === eventDate;

    const sameLocation =
      normalizeText(existingEvent.venueAddress) === venueAddress;

    if (!samePerson || !sameDate || !sameLocation) {
      continue;
    }

    // Check the actual payment record.
    const existingPayment = await Payment.findOne({
      bookingId: existingBooking._id,
    }).sort({ createdAt: -1 });

    // Captured payment: never charge again.
    if (existingPayment?.status === 'captured') {
      return buildBookingResult(
        existingBooking,
        true,
        true,
        'captured',
        'Payment has already been completed for this decoration package and event. You will not be charged again.',
      );
    }

    // Reuse an existing pending booking.
    if (existingBooking.status === 'pending-payment') {
      return buildBookingResult(
        existingBooking,
        true,
        false,
        existingPayment?.status || 'not-created',
        'A booking already exists for this decoration package. You can continue with its pending payment.',
      );
    }

    // Reuse a failed booking and allow payment retry.
    if (existingBooking.status === 'payment-failed') {
      return buildBookingResult(
        existingBooking,
        true,
        false,
        'failed',
        'A previous payment attempt failed. You can retry payment for the existing booking.',
      );
    }

    // A confirmed booking without a captured payment must not
    // be treated as paid or sent through another payment attempt.
    if (existingBooking.status === 'confirmed') {
      throw new AppError(
        'This package already has a confirmed booking. Please contact the organiser before attempting another payment.',
        409,
      );
    }
  }

  // No matching booking exists: create a new booking.
  const booking = await Booking.create({
    customerId,
    organizerId: organizer.userId,
    eventId: event._id,
    galleryPackageId: customization.galleryPackageId,
    customizationId: customization._id,
    amount: customization.packagePrice,
    currency: 'INR',
    status: 'pending-payment',
  });

  return buildBookingResult(
    booking,
    false,
    false,
    'not-created',
    'Your booking has been created. Please complete payment.',
  );
};