
import type { Request, Response, NextFunction } from 'express';

import {
  createEnquiry as createEnquiryService,
  getCustomerEnquiries,
  getEnquiryById,
  closeEnquiry,
  getOrganizerEnquiries,
  respondToOrganizerEnquiry,
  EnquiryServiceError,
} from './enquiry.service.js';

import {
  createEnquirySchema,
  respondToEnquirySchema,
} from './enquiry.validation.js';

const getCustomerId = (req: Request): string => {
  if (!req.user || req.user.role !== 'customer') {
    throw new EnquiryServiceError(
      'Only customers can access this resource',
      403,
    );
  }

  return req.user.userId;
};

const getOrganizerId = (req: Request): string => {
  if (!req.user || req.user.role !== 'organizer') {
    throw new EnquiryServiceError(
      'Only organizers can access this resource',
      403,
    );
  }

  return req.user.userId;
};

// Customer: Create an enquiry
export const createEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const customerId = getCustomerId(req);
    const validatedData = createEnquirySchema.parse(req.body);

    const enquiry = await createEnquiryService(
      customerId,
      validatedData,
    );

    res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

// Customer: Get all my enquiries
export const getMyEnquiries = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const customerId = getCustomerId(req);
    const enquiries = await getCustomerEnquiries(customerId);

    res.status(200).json({
      success: true,
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
};

// Customer: Get a specific enquiry
export const getEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const customerId = getCustomerId(req);
    const enquiryId = req.params.id;

    if (typeof enquiryId !== 'string') {
      throw new EnquiryServiceError('Invalid enquiry ID', 400);
    }

    const enquiry = await getEnquiryById(enquiryId, customerId);

    res.status(200).json({
      success: true,
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

// Customer: Close an enquiry
export const closeMyEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const customerId = getCustomerId(req);
    const enquiryId = req.params.id;

    if (typeof enquiryId !== 'string') {
      throw new EnquiryServiceError('Invalid enquiry ID', 400);
    }

    const enquiry = await closeEnquiry(enquiryId, customerId);

    res.status(200).json({
      success: true,
      message: 'Enquiry closed successfully',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

// Organizer: Get all enquiries assigned to me
export const getMyOrganizerEnquiries = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organizerId = getOrganizerId(req);
    const enquiries = await getOrganizerEnquiries(organizerId);

    res.status(200).json({
      success: true,
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
};

// Organizer: Respond to an enquiry
export const respondToMyEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organizerId = getOrganizerId(req);
    const enquiryId = req.params.id;

    if (typeof enquiryId !== 'string') {
      throw new EnquiryServiceError('Invalid enquiry ID', 400);
    }

    const validatedData = respondToEnquirySchema.parse(req.body);

    const enquiry = await respondToOrganizerEnquiry(
      enquiryId,
      organizerId,
      validatedData.organizerResponse,
    );

    res.status(200).json({
      success: true,
      message: 'Response submitted successfully',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};
