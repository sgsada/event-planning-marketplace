
import mongoose from 'mongoose';

import Event from './event.model.js';
import OrganizerGallery from '../organizers/organizer-gallery.model.js';
import OrganizerService from '../organizer-services/organizer-service.model.js';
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

// Delete Cloudinary inspiration images safely.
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

// Retrieve active services and calculate prices on the server.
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

// CREATE EVENT
export const createEvent = async (
  customerId: string,
  data: CreateEventInput,
  inspirationImages: InspirationImage[] = [],
) => {
  try {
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

    const remainingImages = existingImages.filter((image) =>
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

    // Delete removed images only after successful database save.
    await cleanupInspirationImages(imagesToRemove);

    return event;
  } catch (error) {
    // Newly uploaded images are not retained if update fails.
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
