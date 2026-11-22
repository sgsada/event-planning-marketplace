
import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

import AppError from '../utils/app-error.js';

const errorMiddleware = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  let statusCode = 500;
  let status: 'fail' | 'error' = 'error';
  let message = 'Something went wrong. Please try again later.';

  if (error instanceof ZodError) {
  res.status(400).json({
    success: false,
    status: 'fail',
    message: 'Validation failed.',
    errors: error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    })),
  });
  return;
}

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    status = error.status;
    message = error.message;
  }

  res.status(statusCode).json({
    success: false,
    status,
    message,
  });
};

export default errorMiddleware;
