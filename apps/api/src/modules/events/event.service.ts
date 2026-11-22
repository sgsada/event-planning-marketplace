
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
