
import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import {
  createOrganizerServiceSchema,
  updateOrganizerServiceSchema,
} from './organizer-service.validation.js';

import {
  createService,
  getMyServices,
  getMyServiceById,
  updateService,
  deleteService,
  getPublicServices,
} from './organizer-service.service.js';

export const getPublicServicesList = async (
  _req: Request,
  res: Response,
) => {
  try {
    const services = await getPublicServices();

    return res.status(200).json({
      success: true,
      data: { services },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve available services',
    });
  }
};

export const createMyService = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      return res.status(403).json({
        success: false,
        message: 'Only organizers can create services',
      });
    }

    const input = createOrganizerServiceSchema.parse(req.body);
    const service = await createService(req.user.userId, input);

    return res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: { service },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.issues,
      });
    }

    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'Unable to create service',
    });
  }
};

export const getMyServicesList = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      return res.status(403).json({
        success: false,
        message: 'Only organizers can view services',
      });
    }

    const services = await getMyServices(req.user.userId);

    return res.status(200).json({
      success: true,
      data: { services },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve services',
    });
  }
};

export const getMyService = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      return res.status(403).json({
        success: false,
        message: 'Only organizers can view services',
      });
    }

    const service = await getMyServiceById(
      req.user.userId,
      String(req.params.id),
    );

    return res.status(200).json({
      success: true,
      data: { service },
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error instanceof Error ? error.message : 'Service not found',
    });
  }
};

export const updateMyService = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      return res.status(403).json({
        success: false,
        message: 'Only organizers can update services',
      });
    }

    const input = updateOrganizerServiceSchema.parse(req.body);
    const service = await updateService(
      req.user.userId,
      String(req.params.id),
      input,
    );

    return res.status(200).json({
      success: true,
      message: 'Service updated successfully',
      data: { service },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.issues,
      });
    }

    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'Unable to update service',
    });
  }
};

export const deleteMyService = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      return res.status(403).json({
        success: false,
        message: 'Only organizers can delete services',
      });
    }

    await deleteService(req.user.userId, String(req.params.id));

    return res.status(200).json({
      success: true,
      message: 'Service deleted successfully',
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error instanceof Error ? error.message : 'Unable to delete service',
    });
  }
};
