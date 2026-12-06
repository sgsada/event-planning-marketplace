
import mongoose from 'mongoose';

import Event from './event.model.js';
import OrganizerGallery from '../organizers/organizer-gallery.model.js';
import AppError from '../../utils/app-error.js';

import type {
  CreateEventInput,
  UpdateEventInput,
} from './event.validation.js';

const validateThemeImage = async (
  themeImageId: string | undefined,
  theme: string | undefined,
) => {
  if (!themeImageId) {
    return {
      themeImageId: null,
      themeImageUrl: null,
    };
  }

  if (!mongoose.isValidObjectId(themeImageId)) {
    throw new AppError('Invalid theme image ID.', 400);
  }

  if (!theme) {
    throw new AppError(
      'Please select an event theme before choosing an image.',
      400,
    );
  }

  const galleryItem = await OrganizerGallery.findOne({
    _id: themeImageId,
    isActive: true,
    mediaType: 'image',
    theme: theme.trim().toLowerCase(),
  });

  if (!galleryItem) {
    throw new AppError(
      'The selected theme image is no longer available for this theme.',
      400,
    );
  }

  return {
    themeImageId: galleryItem._id,
    themeImageUrl: galleryItem.mediaUrl,
  };
};

// CREATE EVENT
export const createEvent = async (
  customerId: string,
  data: CreateEventInput,
) => {
  const { themeImageId, themeImageUrl } = await validateThemeImage(
    data.themeImageId,
    data.theme,
  );

  const eventData = { ...data };
  delete eventData.themeImageId;

  return Event.create({
    ...eventData,
    themeImageId,
    themeImageUrl,
    customerId,
  });
};

// GET CUSTOMER EVENTS
export const getCustomerEvents = async (customerId: string) =>
  Event.find({ customerId }).sort({ createdAt: -1 });

// GET EVENT BY ID
export const getEventById = async (
  eventId: string,
  customerId: string,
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

// UPDATE EVENT
export const updateEvent = async (
  eventId: string,
  customerId: string,
  data: UpdateEventInput,
) => {
  const event = await getEventById(eventId, customerId);

  // Published events cannot be modified.
  if (event.visibility === 'public') {
    throw new AppError(
      'Published events cannot be modified.',
      400,
    );
  }

  if (event.status !== 'draft' && event.status !== 'planning') {
    throw new AppError(
      'Only draft or private planning events can be updated.',
      400,
    );
  }

  const updateData = { ...data };

  // Validate a newly selected image.
  if (data.themeImageId !== undefined) {
    const image = await validateThemeImage(
      data.themeImageId,
      data.theme ?? event.theme ?? undefined,
    );

    event.themeImageId = image.themeImageId;
    event.themeImageUrl = image.themeImageUrl;

    delete updateData.themeImageId;
  } else if (
    data.theme !== undefined &&
    data.theme.trim().toLowerCase() !==
      (event.theme ?? '').trim().toLowerCase()
  ) {
    // Clear the selected image if the theme changes.
    event.themeImageId = null;
    event.themeImageUrl = null;
  }

  Object.assign(event, updateData);

  await event.save();

  return event;
};

// DELETE EVENT
export const deleteEvent = async (
  eventId: string,
  customerId: string,
) => {
  const event = await getEventById(eventId, customerId);

  // Published events cannot be deleted.
  if (event.visibility === 'public') {
    throw new AppError(
      'Published events cannot be deleted.',
      400,
    );
  }

  if (event.status !== 'draft') {
    throw new AppError(
      'Only private draft events can be deleted.',
      400,
    );
  }

  await event.deleteOne();

  return event;
};

// GET AVAILABLE EVENTS FOR ORGANISERS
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

// GET AVAILABLE EVENT BY ID
export const getAvailableEventById = async (eventId: string) => {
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
      404,
    );
  }

  return event;
};

// PUBLISH EVENT
export const publishEvent = async (
  eventId: string,
  customerId: string,
) => {
  const event = await getEventById(eventId, customerId);

  if (event.visibility === 'public') {
    throw new AppError(
      'This event has already been published.',
      400,
    );
  }

  if (event.status !== 'draft' && event.status !== 'planning') {
    throw new AppError(
      'Only draft or private planning events can be published.',
      400,
    );
  }

  const now = new Date();

  if (!event.eventDate || event.eventDate <= now) {
    throw new AppError(
      'Please provide a future event date before publishing.',
      400,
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

  if (event.quotationDeadline && event.quotationDeadline <= now) {
    throw new AppError(
      'The quotation deadline must be in the future.',
      400,
    );
  }

  event.status = 'planning';
  event.visibility = 'public';

  await event.save();

  return event;
};
