
import type { Request, Response } from 'express';

import {
  getCustomerShortlist,
  addToCustomerShortlist,
  removeFromCustomerShortlist,
} from './customer-gallery-shortlist.service.js';

const checkCustomer = (req: Request, res: Response): boolean => {
  if (!req.user || req.user.role !== 'customer') {
    res.status(403).json({
      success: false,
      message: 'Only customers can manage their shortlist',
    });

    return false;
  }

  return true;
};

export const getMyShortlist = async (
  req: Request,
  res: Response,
) => {
  try {
    if (!checkCustomer(req, res)) return;

    const shortlist = await getCustomerShortlist(req.user!.userId);

    return res.status(200).json({
      success: true,
      message: 'Shortlist retrieved successfully',
      data: { shortlist },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Unable to retrieve shortlist',
    });
  }
};

export const addShortlistItem = async (
  req: Request,
  res: Response,
) => {
  try {
    if (!checkCustomer(req, res)) return;

    const galleryItemId = req.params.galleryItemId;

    if (
      typeof galleryItemId !== 'string' ||
      !galleryItemId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Gallery image ID is required',
      });
    }

    const shortlistItem = await addToCustomerShortlist(
      req.user!.userId,
      galleryItemId,
    );

    return res.status(200).json({
      success: true,
      message: 'Photo added to shortlist',
      data: { shortlistItem },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Unable to add photo to shortlist',
    });
  }
};

export const removeShortlistItem = async (
  req: Request,
  res: Response,
) => {
  try {
    if (!checkCustomer(req, res)) return;

    const galleryItemId = req.params.galleryItemId;

    if (
      typeof galleryItemId !== 'string' ||
      !galleryItemId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Gallery image ID is required',
      });
    }

    await removeFromCustomerShortlist(
      req.user!.userId,
      galleryItemId,
    );

    return res.status(200).json({
      success: true,
      message: 'Photo removed from shortlist',
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Unable to remove photo from shortlist',
    });
  }
};
