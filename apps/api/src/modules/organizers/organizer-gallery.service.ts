
import mongoose from 'mongoose';

import Organizer from './organizer.model.js';
import OrganizerGallery from './organizer-gallery.model.js';

import type {
  CreateOrganizerGalleryInput,
  UpdateOrganizerGalleryInput,
} from './organizer-gallery.validation.js';

// Find organizer using logged-in user's ID
const findOrganizer = async (userId: string) => {
  const organizer = await Organizer.findOne({ userId });

  if (!organizer) {
    throw new Error('Organizer profile not found');
  }

  return organizer;
};

// Get logged-in organizer's complete gallery
export const getOrganizerGallery = async (userId: string) => {
  const organizer = await findOrganizer(userId);

  return OrganizerGallery.find({
    organizerId: organizer._id,
  }).sort({ createdAt: -1 });
};

// Get public gallery for one organizer
export const getPublicOrganizerGallery = async (
  organizerId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(organizerId)) {
    throw new Error('Invalid organizer ID');
  }

  return OrganizerGallery.find({
    organizerId,
    isActive: true,
  }).sort({ createdAt: -1 });
};

// Get public gallery items for a selected birthday theme
// Returns active images and videos from all organizers
export const getPublicGalleryByTheme = async (theme: string) => {
  const normalizedTheme = theme.trim().toLowerCase();

  if (!normalizedTheme) {
    throw new Error('Theme is required');
  }

  return OrganizerGallery.find({
    theme: normalizedTheme,
    isActive: true,
  })
    .populate({
      path: 'organizerId',
      select: 'businessName name',
    })
    .sort({ createdAt: -1 });
};

// Create gallery item
export const createOrganizerGalleryItem = async (
  userId: string,
  input: CreateOrganizerGalleryInput,
  media: {
    mediaType: 'image' | 'video';
    mediaUrl: string;
    publicId?: string;
    thumbnailUrl?: string;
  },
) => {
  const organizer = await findOrganizer(userId);

  return OrganizerGallery.create({
    organizerId: organizer._id,
    title: input.title,
    description: input.description,
    category: input.category,
    theme: input.theme?.trim().toLowerCase() || undefined,
    mediaType: media.mediaType,
    mediaUrl: media.mediaUrl,
    publicId: media.publicId,
    thumbnailUrl: media.thumbnailUrl,
  });
};

// Update gallery item
export const updateOrganizerGalleryItem = async (
  userId: string,
  galleryId: string,
  input: UpdateOrganizerGalleryInput,
) => {
  if (!mongoose.Types.ObjectId.isValid(galleryId)) {
    throw new Error('Invalid gallery item ID');
  }

  const organizer = await findOrganizer(userId);

  const galleryItem = await OrganizerGallery.findOne({
    _id: galleryId,
    organizerId: organizer._id,
  });

  if (!galleryItem) {
    throw new Error('Gallery item not found');
  }

  if (input.isCover === true) {
    if (galleryItem.mediaType !== 'image') {
      throw new Error('Only images can be selected as cover');
    }

    await OrganizerGallery.updateMany(
      {
        organizerId: organizer._id,
        _id: { $ne: galleryItem._id },
        isCover: true,
      },
      { $set: { isCover: false } },
    );
  }

  if (input.title !== undefined) {
    galleryItem.title = input.title;
  }

  if (input.description !== undefined) {
    galleryItem.description = input.description;
  }

  if (input.category !== undefined) {
    galleryItem.category = input.category;
  }

  if (input.theme !== undefined) {
    galleryItem.theme = input.theme.trim().toLowerCase();
  }

  if (input.isActive !== undefined) {
    galleryItem.isActive = input.isActive;
  }

  if (input.isCover !== undefined) {
    galleryItem.isCover = input.isCover;
  }

  await galleryItem.save();

  return galleryItem;
};

// Delete gallery item
export const deleteOrganizerGalleryItem = async (
  userId: string,
  galleryId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(galleryId)) {
    throw new Error('Invalid gallery item ID');
  }

  const organizer = await findOrganizer(userId);

  const galleryItem = await OrganizerGallery.findOneAndDelete({
    _id: galleryId,
    organizerId: organizer._id,
  });

  if (!galleryItem) {
    throw new Error('Gallery item not found');
  }

  return galleryItem;
};
