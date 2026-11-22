
import type { Request, Response, NextFunction } from 'express';

import AppError from '../utils/app-error.js';

type UserRole = 'customer' | 'organizer';

const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): void => {
    if (!req.user) {
      next(new AppError('Authentication required.', 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          'You do not have permission to access this resource.',
          403,
        ),
      );
      return;
    }

    next();
  };
};

export default authorizeRoles;
