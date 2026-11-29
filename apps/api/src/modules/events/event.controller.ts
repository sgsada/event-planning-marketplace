
import type { Request, Response, NextFunction } from 'express';
import * as eventService from './event.service.js';
import {
  createEventSchema,
  updateEventSchema,
} from './event.validation.js';
import AppError from '../../utils/app-error.js';

const getEventId = (req: Request): string => {
  const eventId = req.params.id;

  if (typeof eventId !== 'string') {
    throw new AppError('Invalid event ID.', 400);
  }

  return eventId;
};

// Create a birthday event
export const createEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    const data = createEventSchema.parse(req.body);
    const event = await eventService.createEvent(
      req.user.userId,
      data
    );

    res.status(201).json({
      success: true,
      message: 'Birthday event created successfully.',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// Get all events belonging to the logged-in customer
export const getMyEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    const events = await eventService.getCustomerEvents(
      req.user.userId
    );

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

// Get one event belonging to the logged-in customer
export const getEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    const event = await eventService.getEventById(
      getEventId(req),
      req.user.userId
    );

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// Update a customer event
export const updateEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    const data = updateEventSchema.parse(req.body);

    const event = await eventService.updateEvent(
      getEventId(req),
      req.user.userId,
      data
    );

    res.status(200).json({
      success: true,
      message: 'Birthday event updated successfully.',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// Delete a draft customer event
export const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    await eventService.deleteEvent(
      getEventId(req),
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: 'Birthday event deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// Publish a customer event for organisers
export const publishEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError('Customer access required.', 403);
    }

    const event = await eventService.publishEvent(
      getEventId(req),
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: 'Event published successfully. Organisers can now view it.',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// Get all published events for organisers
export const getAvailableEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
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

// Get one published event for organisers
export const getAvailableEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      throw new AppError('Organizer access required.', 403);
    }

    const event = await eventService.getAvailableEventById(
      getEventId(req)
    );

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};
