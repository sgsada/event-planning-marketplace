
import type { Request, Response, NextFunction } from 'express';

import AppError from '../../utils/app-error.js';

import {
  createQuotation,
  createEventQuotation,
  getOrganizerQuotations,
  getCustomerQuotations,
  acceptQuotation,
  rejectQuotation,
} from './quotation.service.js';

import {
  createQuotationSchema,
  createEventQuotationSchema,
} from './quotation.validation.js';

export const createMyQuotation = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      throw new AppError(
        'Only organizers can create quotations.',
        403,
      );
    }

    const data = createQuotationSchema.parse(req.body);

    const quotation = await createQuotation(
      req.user.userId,
      data,
    );

    res.status(201).json({
      success: true,
      message: 'Quotation created successfully.',
      data: { quotation },
    });
  } catch (error) {
    next(error);
  }
};

export const createMyEventQuotation = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      throw new AppError(
        'Only organizers can submit event quotations.',
        403,
      );
    }

    const data = createEventQuotationSchema.parse(req.body);

    const quotation = await createEventQuotation(
      req.user.userId,
      data,
    );

    res.status(201).json({
      success: true,
      message: 'Event quotation submitted successfully.',
      data: { quotation },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrganizerQuotations = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'organizer') {
      throw new AppError(
        'Only organizers can view these quotations.',
        403,
      );
    }

    const quotations = await getOrganizerQuotations(
      req.user.userId,
    );

    res.status(200).json({
      success: true,
      data: { quotations },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyCustomerQuotations = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError(
        'Only customers can view these quotations.',
        403,
      );
    }

    const quotations = await getCustomerQuotations(
      req.user.userId,
    );

    res.status(200).json({
      success: true,
      data: { quotations },
    });
  } catch (error) {
    next(error);
  }
};

export const acceptMyQuotation = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError(
        'Only customers can accept quotations.',
        403,
      );
    }

    const quotation = await acceptQuotation(
      String(req.params.id),
      req.user.userId,
    );

    res.status(200).json({
      success: true,
      message: 'Quotation accepted successfully.',
      data: { quotation },
    });
  } catch (error) {
    next(error);
  }
};

export const rejectMyQuotation = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      throw new AppError(
        'Only customers can reject quotations.',
        403,
      );
    }

    const quotation = await rejectQuotation(
      String(req.params.id),
      req.user.userId,
    );

    res.status(200).json({
      success: true,
      message: 'Quotation rejected successfully.',
      data: { quotation },
    });
  } catch (error) {
    next(error);
  }
};
