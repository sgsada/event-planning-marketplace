
import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import {
  createOrganizerGallerySchema,
  updateOrganizerGallerySchema,
  galleryOccasions,
} from './organizer-gallery.validation.js';

import type { GalleryOccasion } from './organizer-gallery.model.js';

import {
  createOrganizerGalleryItem,
  getOrganizerGallery,
  getPublicOrganizerGallery,
  getPublicGalleryByTheme,
  updateOrganizerGalleryItem,
  deleteOrganizerGalleryItem,
} from './organizer-gallery.service.js';

import { uploadToCloudinary } from '../../utils/upload-to-cloudinary.js';
import cloudinary from '../../config/cloudinary.js';

interface UploadedGalleryFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

type GalleryRequest = Request & {
  file?: UploadedGalleryFile;
};

type GalleryBody = Record<string, unknown>;

// Convert multipart FormData values into the types expected by Zod.
const normalizeGalleryBody = (body: unknown): GalleryBody => {
  if (
    typeof body !== 'object' ||
    body === null ||
    Array.isArray(body)
  ) {
    return {};
  }

  const normalized: GalleryBody = { ...body as GalleryBody };

  // Convert packageItems JSON string into an array.
  if (typeof normalized.packageItems === 'string') {
    try {
      normalized.packageItems = JSON.parse(normalized.packageItems);
    } catch {
      throw new Error('Package items must contain valid JSON');
    }
  }

  // Convert numeric FormData values.
  for (const field of ['packagePrice', 'birthdayNumber'] as const) {
    const value = normalized[field];

    if (typeof value === 'string') {
      if (!value.trim() && field === 'birthdayNumber') {
        normalized[field] = undefined;
      } else if (value.trim()) {
        const numberValue = Number(value);

        if (!Number.isFinite(numberValue)) {
          throw new Error(`${field} must be a valid number`);
        }

        normalized[field] = numberValue;
      }
    }
  }

  // Convert boolean FormData values.
  for (const field of ['isActive', 'isCover'] as const) {
    const value = normalized[field];

    if (typeof value === 'string') {
      if (value === 'true') {
        normalized[field] = true;
      } else if (value === 'false') {
        normalized[field] = false;
      }
    }
  }

  return normalized;
};

// Check organizer authentication.
const checkOrganizer = (req: Request, res: Response): boolean => {
  if (!req.user || req.user.role !== 'organizer') {
    res.status(403).json({
      success: false,
      message: 'Only organizers can manage gallery items',
    });

    return false;
  }

  return true;
};

// Safely get gallery ID.
const getGalleryId = (req: Request): string | null => {
  const id = req.params.id;

  if (typeof id !== 'string' || !id.trim()) {
    return null;
  }

  return id;
};

// PUBLIC GET: Customers can view an organizer's active gallery.
export const getPublicGallery = async (
  req: Request,
  res: Response,
) => {
  try {
    const organizerId = req.params.organizerId;

    if (
      typeof organizerId !== 'string' ||
      !organizerId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Organizer ID is required',
      });
    }

    const gallery = await getPublicOrganizerGallery(organizerId);

    return res.status(200).json({
      success: true,
      message: 'Public gallery retrieved successfully',
      data: { gallery },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Unable to retrieve public gallery',
    });
  }
};

// PUBLIC GET: Customers can view active gallery items by occasion and theme.
export const getPublicThemeGallery = async (
  req: Request,
  res: Response,
) => {
  try {
    const theme = req.params.theme;
    const occasion = req.query.occasion;

    if (typeof theme !== 'string' || !theme.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Theme is required',
      });
    }

    if (
      typeof occasion !== 'string' ||
      !galleryOccasions.includes(occasion as GalleryOccasion)
    ) {
      return res.status(400).json({
        success: false,
        message: 'A valid occasion is required',
      });
    }

    const gallery = await getPublicGalleryByTheme(
      theme,
      occasion as GalleryOccasion,
    );

    return res.status(200).json({
      success: true,
      message: 'Occasion theme gallery retrieved successfully',
      data: { gallery },
    });
  } catch (error) {
    console.error('Theme gallery retrieval failed:', error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Unable to retrieve theme gallery',
    });
  }
};

// PRIVATE GET: Get logged-in organizer's gallery.
export const getMyGallery = async (
  req: Request,
  res: Response,
) => {
  try {
    if (!checkOrganizer(req, res)) return;

    const gallery = await getOrganizerGallery(req.user!.userId);

    return res.status(200).json({
      success: true,
      message: 'Gallery retrieved successfully',
      data: { gallery },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Unable to retrieve gallery',
    });
  }
};

// POST: Upload gallery image/video with package details.
export const createGalleryItem = async (
  req: GalleryRequest,
  res: Response,
) => {
  let uploadedPublicId: string | undefined;
  let uploadedResourceType: 'image' | 'video' = 'image';

  try {
    if (!checkOrganizer(req, res)) return;

    const normalizedBody = normalizeGalleryBody(req.body);
    const input = createOrganizerGallerySchema.parse(normalizedBody);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image or video',
      });
    }

    if (
      !req.file.mimetype.startsWith('image/') &&
      !req.file.mimetype.startsWith('video/')
    ) {
      return res.status(400).json({
        success: false,
        message: 'Only image and video files are allowed',
      });
    }

    const uploadedMedia = await uploadToCloudinary(req.file);

    uploadedPublicId = uploadedMedia.publicId;
    uploadedResourceType = uploadedMedia.mediaType;

    const galleryItem = await createOrganizerGalleryItem(
      req.user!.userId,
      input,
      uploadedMedia,
    );

    return res.status(201).json({
      success: true,
      message: 'Gallery item uploaded successfully',
      data: { galleryItem },
    });
  } catch (error) {
    console.error('Gallery upload failed:', error);

    if (uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(uploadedPublicId, {
          resource_type: uploadedResourceType,
        });
      } catch (cleanupError) {
        console.error('Cloudinary cleanup failed:', cleanupError);
      }
    }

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
          : 'Unable to upload gallery item',
    });
  }
};

// PATCH: Update gallery item.
export const updateGalleryItem = async (
  req: Request,
  res: Response,
) => {
  try {
    if (!checkOrganizer(req, res)) return;

    const galleryId = getGalleryId(req);

    if (!galleryId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid gallery item ID',
      });
    }

    const normalizedBody = normalizeGalleryBody(req.body);
    const input = updateOrganizerGallerySchema.parse(normalizedBody);

    const galleryItem = await updateOrganizerGalleryItem(
      req.user!.userId,
      galleryId,
      input,
    );

    return res.status(200).json({
      success: true,
      message: 'Gallery item updated successfully',
      data: { galleryItem },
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
          : 'Unable to update gallery item',
    });
  }
};

// DELETE: Delete gallery item.
export const removeGalleryItem = async (
  req: Request,
  res: Response,
) => {
  try {
    if (!checkOrganizer(req, res)) return;

    const galleryId = getGalleryId(req);

    if (!galleryId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid gallery item ID',
      });
    }

    const galleryItem = await deleteOrganizerGalleryItem(
      req.user!.userId,
      galleryId,
    );

    if (galleryItem.publicId) {
      try {
        await cloudinary.uploader.destroy(galleryItem.publicId, {
          resource_type: galleryItem.mediaType,
        });
      } catch (cloudinaryError) {
        console.error('Cloudinary deletion failed:', cloudinaryError);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Gallery item deleted successfully',
      data: { galleryItem },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Unable to delete gallery item',
    });
  }
};
