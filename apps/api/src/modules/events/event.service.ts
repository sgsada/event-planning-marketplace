
import mongoose from 'mongoose';

import Event from './event.model.js';
import OrganizerGallery from '../organizers/organizer-gallery.model.js';
import OrganizerService from '../organizer-services/organizer-service.model.js';
import Booking from '../bookings/booking.model.js';
import Payment from '../payments/payment.model.js';
import AppError from '../../utils/app-error.js';
import cloudinary from '../../config/cloudinary.js';

import type {
  CreateEventInput,
  UpdateEventInput,
} from './event.validation.js';

interface InspirationImage {
  mediaUrl: string;
  publicId: string;
}

interface PublishEventOptions {
  confirmDuplicate?: boolean;
}

const normalizeText = (value?: string | null): string =>
  (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

const getDateKey = (value?: Date | string | null): string => {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};

const cleanupInspirationImages = async (
  images: InspirationImage[],
): Promise<void> => {
  await Promise.all(
    images.map(async (image) => {
      try {
        await cloudinary.uploader.destroy(image.publicId, {
          resource_type: 'image',
        });
      } catch (error) {
        console.error('Inspiration image cleanup failed:', error);
      }
    }),
  );
};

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

const resolveSelectedServices = async (serviceIds: string[]) => {
  if (serviceIds.length === 0) {
    return {
      selectedServices: [],
      selectedServicesTotal: 0,
    };
  }

  const services = await OrganizerService.find({
    _id: { $in: serviceIds },
    isActive: true,
  });

  if (services.length !== serviceIds.length) {
    throw new AppError(
      'One or more selected services are unavailable. Please refresh the service catalogue.',
      400,
    );
  }

  const serviceMap = new Map(
    services.map((service) => [
      service._id.toString(),
      service,
    ]),
  );

  const selectedServices = serviceIds.map((serviceId) => {
    const service = serviceMap.get(serviceId);

    if (!service) {
      throw new AppError(
        'A selected service is no longer available.',
        400,
      );
    }

    if (
      service.price === undefined ||
      !Number.isFinite(service.price) ||
      service.price < 0
    ) {
      throw new AppError(
        `A valid price is not available for "${service.serviceName}".`,
        400,
      );
    }

    return {
      serviceId: service._id,
      serviceName: service.serviceName,
      category: service.category,
      pricingType: service.pricingType,
      unitPrice: service.price,
      totalPrice: service.price,
    };
  });

  const selectedServicesTotal = selectedServices.reduce(
    (total, service) => total + service.totalPrice,
    0,
  );

  return {
    selectedServices,
    selectedServicesTotal,
  };
};

// FIND DUPLICATE EVENT DURING CREATE
// Same customer + person + date + venue + theme is a duplicate.
const findDuplicateEventForCustomer = async (
  customerId: string,
  data: CreateEventInput,
) => {
  const personName = normalizeText(data.birthdayPersonName);
  const eventDate = getDateKey(data.eventDate);
  const venueAddress = normalizeText(data.venueAddress);
  const theme = normalizeText(data.theme);

  if (!personName || !eventDate || !venueAddress || !theme) {
    return null;
  }

  const customerEvents = await Event.find({ customerId });

  return (
    customerEvents.find((event) =>
      normalizeText(event.birthdayPersonName) === personName &&
      getDateKey(event.eventDate) === eventDate &&
      normalizeText(event.venueAddress) === venueAddress &&
      normalizeText(event.theme) === theme
    ) ?? null
  );
};

// CREATE EVENT
// Different themes are allowed for the same person, date and venue.
export const createEvent = async (
  customerId: string,
  data: CreateEventInput,
  inspirationImages: InspirationImage[] = [],
) => {
  try {
    const duplicate = await findDuplicateEventForCustomer(
      customerId,
      data,
    );

    if (duplicate) {
      throw new AppError(
        'An event with the same person, date, venue and theme already exists. Please use your existing event instead of creating another.',
        409,
      );
    }

    const {
      themeImageId,
      selectedServiceIds,
      ...eventData
    } = data;

    const {
      themeImageId: validatedImageId,
      themeImageUrl,
    } = await validateThemeImage(themeImageId, data.theme);

    const {
      selectedServices,
      selectedServicesTotal,
    } = await resolveSelectedServices(selectedServiceIds ?? []);

    return await Event.create({
      ...eventData,
      themeImageId: validatedImageId,
      themeImageUrl,
      inspirationImages,
      selectedServices,
      selectedServicesTotal,
      customerId,
    });
  } catch (error) {
    await cleanupInspirationImages(inspirationImages);
    throw error;
  }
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
  newInspirationImages: InspirationImage[] = [],
  removeInspirationImageIds: string[] = [],
) => {
  try {
    const event = await getEventById(eventId, customerId);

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

    const {
      selectedServiceIds,
      themeImageId,
      ...updateData
    } = data;

    if (selectedServiceIds !== undefined) {
      const {
        selectedServices,
        selectedServicesTotal,
      } = await resolveSelectedServices(selectedServiceIds);

      event.set({
        selectedServices,
        selectedServicesTotal,
      });
    }

    if (themeImageId !== undefined) {
      const image = await validateThemeImage(
        themeImageId,
        data.theme ?? event.theme ?? undefined,
      );

      event.themeImageId = image.themeImageId;
      event.themeImageUrl = image.themeImageUrl;
    } else if (
      data.theme !== undefined &&
      data.theme.trim().toLowerCase() !==
        (event.theme ?? '').trim().toLowerCase()
    ) {
      event.themeImageId = null;
      event.themeImageUrl = null;
    }

    Object.assign(event, updateData);

    const existingImages = event.inspirationImages ?? [];

    const imagesToRemove = existingImages.filter((image) =>
      removeInspirationImageIds.includes(image.publicId),
    );

    const remainingImages = existingImages.filter(
      (image) =>
        !removeInspirationImageIds.includes(image.publicId),
    );

    if (remainingImages.length + newInspirationImages.length > 5) {
      throw new AppError(
        'An event can have a maximum of 5 inspiration images.',
        400,
      );
    }

    event.inspirationImages = [
      ...remainingImages,
      ...newInspirationImages,
    ] as typeof event.inspirationImages;

    await event.save();

    await cleanupInspirationImages(imagesToRemove);

    return event;
  } catch (error) {
    await cleanupInspirationImages(newInspirationImages);
    throw error;
  }
};

// DELETE EVENT
export const deleteEvent = async (
  eventId: string,
  customerId: string,
) => {
  const event = await getEventById(eventId, customerId);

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

  const inspirationImages = (event.inspirationImages ?? []).map(
    (image) => ({
      mediaUrl: image.mediaUrl,
      publicId: image.publicId,
    }),
  );

  await event.deleteOne();

  await cleanupInspirationImages(inspirationImages);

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

// FIND AN EXISTING EVENT WITH THE SAME PERSON, DATE, VENUE AND THEME.
const findDuplicateEvent = async (
  eventId: string,
  customerId: string,
) => {
  const event = await getEventById(eventId, customerId);

  const personName = normalizeText(event.birthdayPersonName);
  const eventDate = getDateKey(event.eventDate);
  const venueAddress = normalizeText(event.venueAddress);
  const theme = normalizeText(event.theme);

  if (!personName || !eventDate || !venueAddress || !theme) {
    return null;
  }

  const events = await Event.find({
    _id: { $ne: event._id },
    customerId,
  });

  const duplicate = events.find((candidate) =>
    normalizeText(candidate.birthdayPersonName) === personName &&
    getDateKey(candidate.eventDate) === eventDate &&
    normalizeText(candidate.venueAddress) === venueAddress &&
    normalizeText(candidate.theme) === theme
  );

  if (!duplicate) {
    return null;
  }

  const bookings = await Booking.find({
    customerId,
    eventId: duplicate._id,
  }).select('_id');

  const bookingIds = bookings.map((booking) => booking._id);

  const capturedPayment = bookingIds.length > 0
    ? await Payment.findOne({
        bookingId: { $in: bookingIds },
        status: 'captured',
      }).select('_id')
    : null;

  return {
    eventId: duplicate._id,
    birthdayPersonName: duplicate.birthdayPersonName,
    eventDate: duplicate.eventDate,
    venueAddress: duplicate.venueAddress,
    status: duplicate.status,
    visibility: duplicate.visibility,
    paymentCompleted: Boolean(capturedPayment),
  };
};

// PUBLISH EVENT
export const publishEvent = async (
  eventId: string,
  customerId: string,
  options: PublishEventOptions = {},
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

  if (!event.theme) {
    throw new AppError('Please provide the event theme.', 400);
  }

  if (event.quotationDeadline && event.quotationDeadline <= now) {
    throw new AppError(
      'The quotation deadline must be in the future.',
      400,
    );
  }

  const duplicate = await findDuplicateEvent(eventId, customerId);

  if (duplicate && !options.confirmDuplicate) {
    return {
      published: false,
      duplicateFound: true,
      duplicate,
      message: duplicate.paymentCompleted
        ? 'A matching event with the same theme already exists and payment for that event has been completed. Do you still want to publish this event?'
        : 'A matching event with the same theme already exists. Payment for that event has not been completed. Do you still want to publish this event?',
    };
  }

  event.status = 'planning';
  event.visibility = 'public';

  await event.save();

  return {
    published: true,
    duplicateFound: Boolean(duplicate),
    duplicate,
    event,
    message: 'Event published successfully. Organisers can now view it.',
  };
};
