
import mongoose from 'mongoose';

import Organizer from './organizer.model.js';
import OrganizerGallery from './organizer-gallery.model.js';

import type { GalleryOccasion } from './organizer-gallery.model.js';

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

// Find and validate package pricing
const validatePackagePricing = (
  packagePrice: number,
  packageItems: Array<{
    itemName: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    isIncluded: boolean;
    isRemovable: boolean;
    isQuantityEditable: boolean;
    minQuantity: number;
    maxQuantity?: number;
  }>,
) => {
  const calculatedPrice = packageItems.reduce(
    (total, item) =>
      total +
      (item.isIncluded ? item.quantity * item.unitPrice : 0),
    0,
  );

  if (Math.abs(calculatedPrice - packagePrice) > 0.01) {
    throw new Error(
      'Package price must equal the total of all included default items',
    );
  }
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

// Get public gallery items by occasion and theme
export const getPublicGalleryByTheme = async (
  theme: string,
  occasion: GalleryOccasion,
) => {
  const normalizedTheme = theme.trim().toLowerCase();

  if (!normalizedTheme) {
    throw new Error('Theme is required');
  }

  if (occasion === 'birthday') {
    return OrganizerGallery.find({
      theme: normalizedTheme,
      isActive: true,
      $or: [
        { occasion: 'birthday' },
        { occasion: { $exists: false } },
        { occasion: null },
      ],
    })
      .populate({
        path: 'organizerId',
        select: 'businessName name',
      })
      .sort({ createdAt: -1 });
  }

  return OrganizerGallery.find({
    theme: normalizedTheme,
    occasion,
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

  validatePackagePricing(input.packagePrice, input.packageItems);

  return OrganizerGallery.create({
    organizerId: organizer._id,

    title: input.title,
    description: input.description,

    category: input.category,
    occasion: input.occasion,
    theme: input.theme.trim().toLowerCase(),

    decorationType: input.decorationType,
    characterName: input.characterName,
    birthdayNumber: input.birthdayNumber,

    packagePrice: input.packagePrice,
    packageItems: input.packageItems,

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

  // Validate the complete package if pricing is being updated
  const updatedPackageItems =
    input.packageItems ?? galleryItem.packageItems;

  const updatedPackagePrice =
    input.packagePrice ?? galleryItem.packagePrice;

  if (
    input.packageItems !== undefined ||
    input.packagePrice !== undefined
  ) {
    validatePackagePricing(
      updatedPackagePrice,
      updatedPackageItems,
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

  if (input.occasion !== undefined) {
    galleryItem.occasion = input.occasion;
  }

  if (input.theme !== undefined) {
    galleryItem.theme = input.theme.trim().toLowerCase();
  }

  if (input.decorationType !== undefined) {
    galleryItem.decorationType = input.decorationType;
  }

  if (input.characterName !== undefined) {
    galleryItem.characterName = input.characterName;
  }

  if (input.birthdayNumber !== undefined) {
    galleryItem.birthdayNumber = input.birthdayNumber;
  }

  if (input.packagePrice !== undefined) {
    galleryItem.packagePrice = input.packagePrice;
  }

  if (input.packageItems !== undefined) {
  galleryItem.packageItems = input.packageItems.map((item) => ({
    ...item,
    ...(item._id
      ? { _id: new mongoose.Types.ObjectId(item._id) }
      : {}),
  })) as typeof galleryItem.packageItems;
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
