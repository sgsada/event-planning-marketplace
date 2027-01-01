
import type { Request, Response, NextFunction } from 'express';

import AppError from '../../utils/app-error.js';

import {
  saveCustomerPackageCustomization,
  getCustomerPackageCustomization,
} from './customer-package-customization.service.js';

import {
  customerPackageCustomizationSchema,
} from './customer-package-customization.validation.js';

export const saveMyPackageCustomization = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (req.user?.role !== 'customer') {
      throw new AppError(
        'Only customers can customise packages',
        403,
      );
    }

    const input = customerPackageCustomizationSchema.parse(
      req.body,
    );

    const customization =
      await saveCustomerPackageCustomization(
        req.user.userId,
        input,
      );

    return res.status(200).json({
      success: true,
      message: 'Your customised package has been saved successfully.',
      data: { customization },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyPackageCustomization = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (req.user?.role !== 'customer') {
      throw new AppError(
        'Only customers can view customised packages',
        403,
      );
    }

    const customizationId = String(
      req.params.id ?? '',
    );

    const customization =
      await getCustomerPackageCustomization(
        req.user.userId,
        customizationId,
      );

    return res.status(200).json({
      success: true,
      data: { customization },
    });
  } catch (error) {
    next(error);
  }
};
