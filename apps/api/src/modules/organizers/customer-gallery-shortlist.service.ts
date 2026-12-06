
import mongoose from 'mongoose';

import CustomerGalleryShortlist from './customer-gallery-shortlist.model.js';
import OrganizerGallery from './organizer-gallery.model.js';

export const getCustomerShortlist = async (customerId: string) => {
  return CustomerGalleryShortlist.find({ customerId })
    .sort({ createdAt: -1 })
    .populate({
      path: 'galleryItemId',
      match: {
        isActive: true,
        mediaType: 'image',
      },
      populate: {
        path: 'organizerId',
        select: 'businessName name',
      },
    });
};

export const addToCustomerShortlist = async (
  customerId: string,
  galleryItemId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(galleryItemId)) {
    throw new Error('Invalid gallery image ID');
  }

  const galleryItem = await OrganizerGallery.findOne({
    _id: galleryItemId,
    isActive: true,
    mediaType: 'image',
  });

  if (!galleryItem) {
    throw new Error('Gallery image not found or unavailable');
  }

  await CustomerGalleryShortlist.updateOne(
    { customerId, galleryItemId },
    {
      $setOnInsert: {
        customerId,
        galleryItemId,
      },
    },
    { upsert: true },
  );

  return CustomerGalleryShortlist.findOne({
    customerId,
    galleryItemId,
  }).populate('galleryItemId');
};

export const removeFromCustomerShortlist = async (
  customerId: string,
  galleryItemId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(galleryItemId)) {
    throw new Error('Invalid gallery image ID');
  }

  return CustomerGalleryShortlist.findOneAndDelete({
    customerId,
    galleryItemId,
  });
};
