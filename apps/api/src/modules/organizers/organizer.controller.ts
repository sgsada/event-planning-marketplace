
import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import { createOrganizerSchema } from './organizer.validation.js';
import {
  createOrganizerProfile,
  getOrganizerProfile,
  updateOrganizerProfile,
} from './organizer.service.js';

export const createProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      return res.status(403).json({
        success: false,
        message: 'Only organizers can create business profiles',
      });
    }

    const input = createOrganizerSchema.parse(req.body);

    const profile = await createOrganizerProfile(
      req.user.userId,
      input,
    );

    return res.status(201).json({
      success: true,
      message: 'Business profile created successfully',
      data: { profile },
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
      message:
        error instanceof Error
          ? error.message
          : 'Unable to create business profile',
    });
  }
};

export const getMyProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      return res.status(403).json({
        success: false,
        message: 'Only organizers can access business profiles',
      });
    }

    const profile = await getOrganizerProfile(req.user.userId);

    return res.status(200).json({
      success: true,
      data: { profile },
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Unable to retrieve business profile',
    });
  }
};

export const updateMyProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      return res.status(403).json({
        success: false,
        message: 'Only organizers can update business profiles',
      });
    }

    const input = createOrganizerSchema.partial().parse(req.body);

    const profile = await updateOrganizerProfile(
      req.user.userId,
      input,
    );

    return res.status(200).json({
      success: true,
      message: 'Business profile updated successfully',
      data: { profile },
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
      message:
        error instanceof Error
          ? error.message
          : 'Unable to update business profile',
    });
  }
};
