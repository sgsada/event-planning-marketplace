
import mongoose from 'mongoose';

import Quotation from './quotation.model.js';
import Enquiry from '../enquiries/enquiry.model.js';
import Event from '../events/event.model.js';
import OrganizerService from '../organizer-services/organizer-service.model.js';

import AppError from '../../utils/app-error.js';

import type {
  CreateQuotationInput,
  CreateEventQuotationInput,
} from './quotation.validation.js';

// Calculate quotation totals on the backend.
const calculateQuotation = (
  data: CreateQuotationInput | CreateEventQuotationInput,
) => {
  const items = data.items.map((item) => ({
    ...item,
    total: Math.round(item.quantity * item.unitPrice * 100) / 100,
  }));

  const subtotal =
    Math.round(
      items.reduce((sum, item) => sum + item.total, 0) * 100,
    ) / 100;

  if (data.discount > subtotal) {
    throw new AppError('Discount cannot exceed the subtotal', 400);
  }

  const totalAmount =
    Math.round((subtotal - data.discount) * 100) / 100;

  return {
    items,
    subtotal,
    discount: data.discount,
    totalAmount,
  };
};

// Automatically mark expired pending quotations.
export const expireOldQuotations = async () => {
  const result = await Quotation.updateMany(
    {
      status: 'pending',
      validUntil: { $lte: new Date() },
    },
    {
      $set: { status: 'expired' },
    },
  );

  return result.modifiedCount;
};

// Verify that the selected service belongs to the organiser.
const verifyOrganizerService = async (
  organizerServiceId: string,
  organizerId: string,
) => {
  if (!mongoose.isValidObjectId(organizerServiceId)) {
    throw new AppError('Invalid organiser service ID', 400);
  }

  const service = await OrganizerService.findOne({
    _id: organizerServiceId,
    organizerId,
  });

  if (!service) {
    throw new AppError(
      'Organizer service not found or does not belong to you',
      404,
    );
  }

  return service;
};

// Existing enquiry quotation workflow.
export const createQuotation = async (
  organizerId: string,
  data: CreateQuotationInput,
) => {
  if (!mongoose.isValidObjectId(data.enquiryId)) {
    throw new AppError('Invalid enquiry ID', 400);
  }

  const enquiry = await Enquiry.findOne({
    _id: data.enquiryId,
    organizerId,
  });

  if (!enquiry) {
    throw new AppError(
      'Enquiry not found or does not belong to you',
      404,
    );
  }

  if (
    enquiry.status === 'closed' ||
    enquiry.status === 'rejected'
  ) {
    throw new AppError(
      'This enquiry is no longer available for a quotation',
      400,
    );
  }

  await verifyOrganizerService(data.organizerServiceId, organizerId);

  const existingQuotation = await Quotation.findOne({
    enquiryId: enquiry._id,
  });

  if (existingQuotation) {
    throw new AppError(
      'A quotation already exists for this enquiry',
      409,
    );
  }

  const calculated = calculateQuotation(data);

  try {
    return await Quotation.create({
      quotationType: 'enquiry',
      enquiryId: enquiry._id,
      customerId: enquiry.customerId,
      organizerId,
      eventId: enquiry.eventId,
      organizerServiceId: data.organizerServiceId,
      title: data.title,
      description: data.description,
      ...calculated,
      currency: 'INR',
      termsAndConditions: data.termsAndConditions,
      validUntil: data.validUntil,
      status: 'pending',
    });
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      throw new AppError(
        'A quotation already exists for this enquiry',
        409,
      );
    }

    throw error;
  }
};

// Direct event quotation workflow.
export const createEventQuotation = async (
  organizerId: string,
  data: CreateEventQuotationInput,
) => {
  if (!mongoose.isValidObjectId(data.eventId)) {
    throw new AppError('Invalid event ID', 400);
  }

  const now = new Date();

  const event = await Event.findOne({
    _id: data.eventId,
    visibility: 'public',
    status: 'planning',
    eventDate: { $gte: now },
    $or: [
      { quotationDeadline: null },
      { quotationDeadline: { $gte: now } },
    ],
  });

  if (!event) {
    throw new AppError(
      'This event is not available for quotations',
      404,
    );
  }

  await verifyOrganizerService(data.organizerServiceId, organizerId);

  const existingQuotation = await Quotation.findOne({
    quotationType: 'event',
    eventId: event._id,
    organizerId,
  });

  if (existingQuotation) {
    throw new AppError(
      'You have already submitted a quotation for this event',
      409,
    );
  }

  const calculated = calculateQuotation(data);

  try {
    return await Quotation.create({
      quotationType: 'event',
      customerId: event.customerId,
      organizerId,
      eventId: event._id,
      organizerServiceId: data.organizerServiceId,
      title: data.title,
      description: data.description,
      ...calculated,
      currency: 'INR',
      termsAndConditions: data.termsAndConditions,
      validUntil: data.validUntil,
      status: 'pending',
    });
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      throw new AppError(
        'You have already submitted a quotation for this event',
        409,
      );
    }

    throw error;
  }
};

// Get organiser quotations.
// Expire old quotations before returning results.
export const getOrganizerQuotations = async (
  organizerId: string,
) => {
  await expireOldQuotations();

  return Quotation.find({ organizerId })
    .populate('customerId', 'fullName email mobile')
    .populate(
      'eventId',
      'birthdayPersonName age eventDate theme guestCount venueAddress',
    )
    .populate('enquiryId', 'message serviceType status')
    .populate('organizerServiceId')
    .sort({ createdAt: -1 });
};

// Get customer quotations.
// Expire old quotations before returning results.
export const getCustomerQuotations = async (
  customerId: string,
) => {
  await expireOldQuotations();

  return Quotation.find({ customerId })
    .populate('organizerId', 'fullName email mobile')
    .populate(
      'eventId',
      'birthdayPersonName age eventDate theme guestCount venueAddress',
    )
    .populate('enquiryId', 'message serviceType status')
    .populate('organizerServiceId')
    .sort({ createdAt: -1 });
};

// Accept quotation.
export const acceptQuotation = async (
  quotationId: string,
  customerId: string,
) => {
  if (!mongoose.isValidObjectId(quotationId)) {
    throw new AppError('Invalid quotation ID', 400);
  }

  // Expire old quotations first.
  await expireOldQuotations();

  const quotation = await Quotation.findOne({
    _id: quotationId,
    customerId,
  });

  if (!quotation) {
    throw new AppError('Quotation not found', 404);
  }

  if (quotation.status !== 'pending') {
    throw new AppError(
      'Only pending quotations can be accepted',
      400,
    );
  }

  if (quotation.validUntil.getTime() <= Date.now()) {
    quotation.status = 'expired';
    await quotation.save();

    throw new AppError('This quotation has expired', 400);
  }

  // Only one accepted quotation is allowed per event,
  // regardless of whether it originated from an enquiry or direct event.
  const existingAcceptedQuotation = await Quotation.findOne({
    eventId: quotation.eventId,
    customerId,
    status: 'accepted',
    _id: { $ne: quotation._id },
  });

  if (existingAcceptedQuotation) {
    throw new AppError(
      'Another quotation has already been accepted for this event',
      409,
    );
  }

  // Conditional update prevents accepting a quotation
  // that was changed by another request.
  const acceptedQuotation = await Quotation.findOneAndUpdate(
    {
      _id: quotation._id,
      customerId,
      status: 'pending',
      validUntil: { $gt: new Date() },
    },
    {
      $set: { status: 'accepted' },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!acceptedQuotation) {
    throw new AppError(
      'This quotation is no longer available for acceptance',
      409,
    );
  }

  return acceptedQuotation;
};

// Reject quotation.
export const rejectQuotation = async (
  quotationId: string,
  customerId: string,
) => {
  if (!mongoose.isValidObjectId(quotationId)) {
    throw new AppError('Invalid quotation ID', 400);
  }

  const quotation = await Quotation.findOne({
    _id: quotationId,
    customerId,
  });

  if (!quotation) {
    throw new AppError('Quotation not found', 404);
  }

  if (quotation.status !== 'pending') {
    throw new AppError(
      'Only pending quotations can be rejected',
      400,
    );
  }

  if (quotation.validUntil.getTime() <= Date.now()) {
    quotation.status = 'expired';
    await quotation.save();

    throw new AppError('This quotation has expired', 400);
  }

  quotation.status = 'rejected';

  await quotation.save();

  return quotation;
};
