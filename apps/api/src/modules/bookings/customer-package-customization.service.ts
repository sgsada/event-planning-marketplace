import mongoose from 'mongoose';

import AppError from '../../utils/app-error.js';

import CustomerPackageCustomization from './customer-package-customization.model.js';

import type { CustomerPackageCustomizationInput } from './customer-package-customization.validation.js';

import OrganizerGallery from '../organizers/organizer-gallery.model.js';
import OrganizerService from '../organizer-services/organizer-service.model.js';
import Organizer from '../organizers/organizer.model.js';

export const saveCustomerPackageCustomization = async (
  customerId: string,
  input: CustomerPackageCustomizationInput,
) => {
  if (
    !mongoose.Types.ObjectId.isValid(customerId) ||
    !mongoose.Types.ObjectId.isValid(input.galleryPackageId)
  ) {
    throw new AppError('Invalid customer or gallery package ID', 400);
  }

  const galleryPackage = await OrganizerGallery.findById(
    input.galleryPackageId,
  );

  if (!galleryPackage || !galleryPackage.isActive) {
    throw new AppError('Gallery package not found or unavailable', 404);
  }

  const organizer = await Organizer.findOne({
    _id: galleryPackage.organizerId,
  }).lean();

  if (!organizer) {
    throw new AppError('Package organizer not found', 404);
  }

  const submittedOriginalItems = input.packageItems.filter(
    (item) => item.sourceItemId,
  );

  const submittedAdditionalServices = input.packageItems.filter(
    (item) => item.serviceId,
  );

  const submittedIds = input.packageItems.map(
    (item) => item.sourceItemId || item.serviceId,
  );

  if (new Set(submittedIds).size !== submittedIds.length) {
    throw new AppError('Duplicate package items are not allowed', 400);
  }

  const originalItems = galleryPackage.packageItems || [];

  if (submittedOriginalItems.length !== originalItems.length) {
    throw new AppError(
      'All original package items must be submitted',
      400,
    );
  }

  const savedItems: Array<{
    sourceItemId?: mongoose.Types.ObjectId;
    serviceId?: mongoose.Types.ObjectId;
    itemName: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    isIncluded: boolean;
  }> = [];

  for (const submittedItem of submittedOriginalItems) {
    const originalItem = originalItems.find(
      (item) =>
        item._id?.toString() === submittedItem.sourceItemId,
    );

    if (!originalItem) {
      throw new AppError(
        'An invalid original package item was submitted',
        400,
      );
    }

    if (!originalItem.isRemovable && !submittedItem.isIncluded) {
      throw new AppError(
        `${originalItem.itemName} cannot be removed from this package`,
        400,
      );
    }

    if (
      !originalItem.isQuantityEditable &&
      submittedItem.quantity !== originalItem.quantity
    ) {
      throw new AppError(
        `Quantity for ${originalItem.itemName} cannot be changed`,
        400,
      );
    }

    if (submittedItem.quantity < originalItem.minQuantity) {
      throw new AppError(
        `Quantity for ${originalItem.itemName} is below the minimum`,
        400,
      );
    }

    if (
      originalItem.maxQuantity !== undefined &&
      submittedItem.quantity > originalItem.maxQuantity
    ) {
      throw new AppError(
        `Quantity for ${originalItem.itemName} exceeds the maximum`,
        400,
      );
    }

    savedItems.push({
      sourceItemId: originalItem._id,
      itemName: originalItem.itemName,
      quantity: submittedItem.quantity,
      unit: originalItem.unit,
      unitPrice: originalItem.unitPrice,
      isIncluded: submittedItem.isIncluded,
    });
  }

  const additionalServiceIds = submittedAdditionalServices.map(
    (item) => new mongoose.Types.ObjectId(item.serviceId),
  );

  const activeServices =
    additionalServiceIds.length > 0
      ? await OrganizerService.find({
          _id: { $in: additionalServiceIds },
          organizerId: organizer.userId,
          isActive: true,
        }).lean()
      : [];

  if (activeServices.length !== additionalServiceIds.length) {
    throw new AppError(
      'One or more additional services are unavailable',
      400,
    );
  }

  for (const submittedItem of submittedAdditionalServices) {
    const service = activeServices.find(
      (item) =>
        item._id.toString() === submittedItem.serviceId,
    );

    if (!service) {
      throw new AppError('Additional service not found', 404);
    }

    if (submittedItem.quantity !== 1) {
      throw new AppError(
        'Additional services must be selected one at a time',
        400,
      );
    }

    const servicePrice = Number(
      service.totalPrice || service.price || 0,
    );

    savedItems.push({
      serviceId: service._id,
      itemName: service.serviceName,
      quantity: 1,
      unit: 'service',
      unitPrice: servicePrice,
      isIncluded: true,
    });
  }

  const packagePrice = savedItems.reduce(
    (total, item) =>
      total +
      (item.isIncluded ? item.quantity * item.unitPrice : 0),
    0,
  );

  const originalPackagePrice = Number(galleryPackage.packagePrice);

  const hasChanges =
    Math.abs(packagePrice - originalPackagePrice) > 0.01 ||
    savedItems.length !== originalItems.length ||
    savedItems.some((item) => {
      if (!item.sourceItemId) {
        return true;
      }

      const originalItem = originalItems.find(
        (original) =>
          original._id?.toString() === item.sourceItemId?.toString(),
      );

      return (
        !originalItem ||
        item.quantity !== originalItem.quantity ||
        item.isIncluded !== originalItem.isIncluded
      );
    });

  const customization =
    await CustomerPackageCustomization.findOneAndUpdate(
      {
        customerId,
        galleryPackageId: galleryPackage._id,
      },
      {
        $set: {
          customerId,
          galleryPackageId: galleryPackage._id,
          organizerId: galleryPackage.organizerId,
          title: galleryPackage.title,
          description: galleryPackage.description,
          category: galleryPackage.category,
          occasion: galleryPackage.occasion,
          theme: galleryPackage.theme,
          mediaUrl: galleryPackage.mediaUrl,
          packageItems: savedItems,
          packagePrice,
          isCustomised: hasChanges,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

  return customization;
};

export const getCustomerPackageCustomization = async (
  customerId: string,
  customizationId: string,
) => {
  if (
    !mongoose.Types.ObjectId.isValid(customerId) ||
    !mongoose.Types.ObjectId.isValid(customizationId)
  ) {
    throw new AppError('Invalid customer or customization ID', 400);
  }

  const customization =
    await CustomerPackageCustomization.findOne({
      _id: customizationId,
      customerId,
    });

  if (!customization) {
    throw new AppError('Saved customised package not found', 404);
  }

  return customization;
};
