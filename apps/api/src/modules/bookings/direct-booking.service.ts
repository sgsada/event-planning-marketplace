
import mongoose from 'mongoose';

import Booking from './booking.model.js';
import CustomerPackageCustomization from './customer-package-customization.model.js';
import Event from '../events/event.model.js';
import Organizer from '../organizers/organizer.model.js';

import AppError from '../../utils/app-error.js';
import { DirectBookingInput } from './direct-booking.validation.js';


export const createDirectBooking = async (
  customerId: string,
  input: DirectBookingInput,
) => {
  if (
    !mongoose.Types.ObjectId.isValid(customerId) ||
    !mongoose.Types.ObjectId.isValid(input.customizationId) ||
    !mongoose.Types.ObjectId.isValid(input.eventId)
  ) {
    throw new AppError('Invalid booking details.', 400);
  }

  const customization =
    await CustomerPackageCustomization.findOne({
      _id: input.customizationId,
      customerId,
    });

  if (!customization) {
    throw new AppError(
      'Customised package not found.',
      404,
    );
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
    throw new AppError(
      'Event not found.',
      404,
    );
  }

  if (event.status === 'cancelled' || event.status === 'completed') {
    throw new AppError(
      'This event cannot be booked.',
      400,
    );
  }

  if (
    !event.eventDate ||
    !event.eventTime ||
    !event.venueAddress?.trim() ||
    !event.guestCount ||
    !event.theme?.trim()
  ) {
    throw new AppError(
      'Please complete the event date, time, venue, guest count and theme before booking.',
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

  const organizerUserId = organizer.userId;

  const existingBooking = await Booking.findOne({
    customerId,
    customizationId: customization._id,
    eventId: event._id,
  });

  if (existingBooking) {
    if (
      existingBooking.status === 'pending-payment' ||
      existingBooking.status === 'payment-failed'
    ) {
      return existingBooking;
    }

    throw new AppError(
      'This package has already been booked for this event.',
      409,
    );
  }

  const booking = await Booking.create({
    customerId,
    organizerId: organizerUserId,
    eventId: event._id,
    galleryPackageId: customization.galleryPackageId,
    customizationId: customization._id,
    amount: customization.packagePrice,
    currency: 'INR',
    status: 'pending-payment',
  });

  return booking;
};
