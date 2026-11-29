
import mongoose from 'mongoose';
import Event from './event.model.js';
import AppError from '../../utils/app-error.js';
import type {
  CreateEventInput,
  UpdateEventInput,
} from './event.validation.js';

export const createEvent = async (
  customerId: string,
  data: CreateEventInput
) => {
  return Event.create({
    ...data,
    customerId,
  });
};

export const getCustomerEvents = async (customerId: string) => {
  return Event.find({ customerId }).sort({ createdAt: -1 });
};

export const getEventById = async (
  eventId: string,
  customerId: string
) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findOne({
    _id: eventId,
    customerId,
  });

  if (!event) {
    throw new AppError('Birthday event not found.', 404);
  }

  return event;
};

export const updateEvent = async (
  eventId: string,
  customerId: string,
  data: UpdateEventInput
) => {
  const event = await getEventById(eventId, customerId);

  if (event.status !== 'draft' && event.status !== 'planning') {
    throw new AppError(
      'Only draft or planning events can be updated.',
      400
    );
  }

  Object.assign(event, data);

  await event.save();

  return event;
};

export const deleteEvent = async (
  eventId: string,
  customerId: string
) => {
  const event = await getEventById(eventId, customerId);

  if (event.status !== 'draft') {
    throw new AppError(
      'Only draft events can be deleted.',
      400
    );
  }

  await event.deleteOne();

  return event;
};

// Get all published events available to organisers
export const getAvailableEvents = async () => {
  const now = new Date();

  return Event.find({
    visibility: 'public',
    status: 'planning',
    eventDate: { $gte: now },
    $or: [
      { quotationDeadline: null },
      { quotationDeadline: { $gte: now } },
    ],
  })
    .select('-customerId')
    .sort({ eventDate: 1, createdAt: -1 });
};

// Get one published event for organisers
export const getAvailableEventById = async (
  eventId: string
) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const now = new Date();

  const event = await Event.findOne({
    _id: eventId,
    visibility: 'public',
    status: 'planning',
    eventDate: { $gte: now },
    $or: [
      { quotationDeadline: null },
      { quotationDeadline: { $gte: now } },
    ],
  }).select('-customerId');

  if (!event) {
    throw new AppError(
      'This event is not available for quotations.',
      404
    );
  }

  return event;
};

export const publishEvent = async (
  eventId: string,
  customerId: string
) => {
  const event = await getEventById(eventId, customerId);

  if (event.status !== 'draft' && event.status !== 'planning') {
    throw new AppError(
      'Only draft or planning events can be published.',
      400
    );
  }

  const now = new Date();

  if (!event.eventDate || event.eventDate <= now) {
    throw new AppError(
      'Please provide a future event date before publishing.',
      400
    );
  }

  if (!event.eventTime) {
    throw new AppError('Please provide the event time.', 400);
  }

  if (!event.venueAddress) {
    throw new AppError('Please provide the venue address.', 400);
  }

  if (!event.guestCount) {
    throw new AppError('Please provide the guest count.', 400);
  }

  if (!event.theme) {
    throw new AppError('Please provide the event theme.', 400);
  }

  if (
    event.quotationDeadline &&
    event.quotationDeadline <= now
  ) {
    throw new AppError(
      'The quotation deadline must be in the future.',
      400
    );
  }

  event.status = 'planning';
  event.visibility = 'public';

  await event.save();

  return event;
};