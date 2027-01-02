import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

import * as eventService from './event.service.js';

import {
  createEventSchema,
  updateEventSchema,
} from './event.validation.js';

import { uploadToCloudinary } from '../../utils/upload-to-cloudinary.js';
import cloudinary from '../../config/cloudinary.js';
import AppError from '../../utils/app-error.js';

interface InspirationImage {
  mediaUrl: string;
  publicId: string;
}

type EventRequest = Request;

const getEventId = (req: Request): string => {
  const eventId = req.params.id;

  if (typeof eventId !== 'string') {
    throw new AppError('Invalid event ID.', 400);
  }

  return eventId;
};

// Normalize multipart and JSON request bodies.
const normalizeEventBody = (body: unknown): Record<string, unknown> => {
  if (
    typeof body !== 'object' ||
    body === null ||
    Array.isArray(body)
  ) {
    return {};
  }

  const normalized = {
    ...(body as Record<string, unknown>),
  };

  // Convert numeric fields received through multipart FormData.
  for (const field of ['age', 'guestCount', 'budget'] as const) {
    const value = normalized[field];

    if (typeof value === 'string') {
      if (!value.trim()) {
        normalized[field] = undefined;
      } else {
        const numberValue = Number(value);

        if (!Number.isFinite(numberValue)) {
          throw new AppError(
            `${field} must be a valid number.`,
            400,
          );
        }

        normalized[field] = numberValue;
      }
    }
  }

  // Parse selected service IDs when provided as JSON strings.
  if (typeof normalized.selectedServiceIds === 'string') {
    try {
      normalized.selectedServiceIds = JSON.parse(
        normalized.selectedServiceIds,
      );
    } catch {
      throw new AppError(
        'Selected service IDs must contain valid JSON.',
        400,
      );
    }
  }

  // Parse requested quotation services from multipart FormData.
  if (typeof normalized.requestedServices === 'string') {
    try {
      normalized.requestedServices = JSON.parse(
        normalized.requestedServices,
      );
    } catch {
      throw new AppError(
        'Requested services must contain valid JSON.',
        400,
      );
    }
  }

  // Ensure requestedServices is an array.
  if (
    normalized.requestedServices !== undefined &&
    !Array.isArray(normalized.requestedServices)
  ) {
    throw new AppError(
      'Requested services must be an array.',
      400,
    );
  }

  return normalized;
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
        console.error(
          'Inspiration image cleanup failed:',
          error,
        );
      }
    }),
  );
};

const uploadInspirationImages = async (
  files: Express.Multer.File[],
): Promise<InspirationImage[]> => {
  if (files.length > 5) {
    throw new AppError(
      'You can upload a maximum of 5 inspiration images.',
      400,
    );
  }

  const uploadedImages: InspirationImage[] = [];

  try {
    for (const file of files) {
      if (!file.mimetype.startsWith('image/')) {
        throw new AppError(
          'Only inspiration images are allowed.',
          400,
        );
      }

      const uploaded = await uploadToCloudinary(
        file,
        'birthday-organizer/event-inspiration',
      );

      uploadedImages.push({
        mediaUrl: uploaded.mediaUrl,
        publicId: uploaded.publicId,
      });
    }

    return uploadedImages;
  } catch (error) {
    await cleanupInspirationImages(uploadedImages);
    throw error;
  }
};

const handleControllerError = (
  error: unknown,
  next: NextFunction,
): void => {
  if (error instanceof ZodError) {
    next(
      new AppError(
        error.issues.map((issue) => issue.message).join(', '),
        400,
      ),
    );
    return;
  }

  next(error);
};

// Create a customer event.
export const createEvent = async (
  req: EventRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  let uploadedImages: InspirationImage[] = [];

  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    const data = createEventSchema.parse(
      normalizeEventBody(req.body),
    );

    const files = (req.files ?? []) as Express.Multer.File[];

    uploadedImages = await uploadInspirationImages(files);

    const event = await eventService.createEvent(
      req.user.userId,
      data,
      uploadedImages,
    );

    res.status(201).json({
      success: true,
      message: 'Birthday event created successfully.',
      data: event,
    });
  } catch (error) {
    await cleanupInspirationImages(uploadedImages);
    handleControllerError(error, next);
  }
};

// Get all events belonging to the logged-in customer.
export const getMyEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    const events = await eventService.getCustomerEvents(
      req.user.userId,
    );

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

// Get one event belonging to the logged-in customer.
export const getEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    const event = await eventService.getEventById(
      getEventId(req),
      req.user.userId,
    );

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// Update a customer event.
export const updateEvent = async (
  req: EventRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  let uploadedImages: InspirationImage[] = [];

  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    const data = updateEventSchema.parse(
      normalizeEventBody(req.body),
    );

    const files = (req.files ?? []) as Express.Multer.File[];

    uploadedImages = await uploadInspirationImages(files);

    const event = await eventService.updateEvent(
      getEventId(req),
      req.user.userId,
      data,
      uploadedImages,
      data.removeInspirationImageIds ?? [],
    );

    res.status(200).json({
      success: true,
      message: 'Birthday event updated successfully.',
      data: event,
    });
  } catch (error) {
    await cleanupInspirationImages(uploadedImages);
    handleControllerError(error, next);
  }
};

// Delete a draft customer event.
export const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    await eventService.deleteEvent(
      getEventId(req),
      req.user.userId,
    );

    res.status(200).json({
      success: true,
      message: 'Birthday event deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// Publish a customer event.
export const publishEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    const confirmDuplicate =
      typeof req.body?.confirmDuplicate === 'boolean'
        ? req.body.confirmDuplicate
        : false;

    const result = await eventService.publishEvent(
      getEventId(req),
      req.user.userId,
      { confirmDuplicate },
    );

    if (!result.published && result.duplicateFound) {
      res.status(200).json({
        success: true,
        requiresConfirmation: true,
        message: result.message,
        data: {
          duplicate: result.duplicate,
        },
      });
      return;
    }

    res.status(200).json({
      success: true,
      requiresConfirmation: false,
      message: result.message,
      data: {
        event: result.event,
        duplicate: result.duplicate,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get all published events for organisers.
export const getAvailableEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      throw new AppError('Organizer access required.', 403);
    }

    const events = await eventService.getAvailableEvents();

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

// Get one published event for organisers.
export const getAvailableEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      throw new AppError('Organizer access required.', 403);
    }

    const event = await eventService.getAvailableEventById(
      getEventId(req),
    );

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};