
import mongoose from 'mongoose';
import Enquiry from './enquiry.model.js';
import Event from '../events/event.model.js';
import OrganizerService from '../organizer-services/organizer-service.model.js';

export class EnquiryServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const createEnquiry = async (
  customerId: string,
  data: {
    eventId: string;
    organizerServiceId: string;
    message: string;
  },
) => {
  if (!mongoose.Types.ObjectId.isValid(data.eventId)) {
    throw new EnquiryServiceError('Invalid event ID', 400);
  }

  if (!mongoose.Types.ObjectId.isValid(data.organizerServiceId)) {
    throw new EnquiryServiceError('Invalid organizer service ID', 400);
  }

  const event = await Event.findOne({
    _id: data.eventId,
    customerId,
  });

  if (!event) {
    throw new EnquiryServiceError(
      'Birthday event not found or does not belong to you',
      404,
    );
  }

  const selectedService = await OrganizerService.findOne({
    _id: data.organizerServiceId,
    isActive: true,
  });

  if (!selectedService) {
    throw new EnquiryServiceError('Organizer service not found or inactive', 404);
  }

  return Enquiry.create({
    customerId,
    eventId: data.eventId,
    organizerId: selectedService.organizerId,
    organizerServiceId: selectedService._id,
    serviceType: selectedService.category,
    message: data.message,
  });
};

export const getCustomerEnquiries = async (customerId: string) => {
  return Enquiry.find({ customerId })
    .populate('eventId', 'birthdayPersonName eventDate theme')
    .populate('organizerId', 'fullName email mobile')
    .populate('organizerServiceId', 'serviceName category description pricingType price')
    .sort({ createdAt: -1 });
};

export const getEnquiryById = async (
  enquiryId: string,
  customerId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(enquiryId)) {
    throw new EnquiryServiceError('Invalid enquiry ID', 400);
  }

  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    customerId,
  })
    .populate('eventId', 'birthdayPersonName eventDate theme')
    .populate('organizerId', 'fullName email mobile')
    .populate('organizerServiceId', 'serviceName category description pricingType price');

  if (!enquiry) {
    throw new EnquiryServiceError('Enquiry not found', 404);
  }

  return enquiry;
};

export const closeEnquiry = async (
  enquiryId: string,
  customerId: string,
) => {
  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    customerId,
  });

  if (!enquiry) {
    throw new EnquiryServiceError('Enquiry not found', 404);
  }

  if (enquiry.status === 'accepted' || enquiry.status === 'rejected') {
    throw new EnquiryServiceError('This enquiry cannot be closed', 400);
  }

  enquiry.status = 'closed';
  await enquiry.save();

  return enquiry;
};

export const getOrganizerEnquiries = async (organizerId: string) => {
  return Enquiry.find({ organizerId })
    .populate('customerId', 'fullName email mobile')
    .populate('eventId', 'birthdayPersonName age eventDate eventTime theme guestCount venueAddress budget')
    .populate('organizerServiceId', 'serviceName category description pricingType price')
    .sort({ createdAt: -1 });
};

export const respondToOrganizerEnquiry = async (
  enquiryId: string,
  organizerId: string,
  organizerResponse: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(enquiryId)) {
    throw new EnquiryServiceError('Invalid enquiry ID', 400);
  }

  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    organizerId,
  });

  if (!enquiry) {
    throw new EnquiryServiceError('Enquiry not found', 404);
  }

  if (enquiry.status !== 'pending') {
    throw new EnquiryServiceError(
      'Only pending enquiries can receive a response',
      400,
    );
  }

  enquiry.organizerResponse = organizerResponse;
  enquiry.status = 'responded';

  await enquiry.save();

  return enquiry;
};
