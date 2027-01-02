
import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';

import AppError from '../utils/app-error.js';

const errorMiddleware = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error('API ERROR:', error);

  // Zod validation errors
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

  // Application errors
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      status: error.status,
      message: error.message,
    });
    return;
  }

  // Mongoose validation errors
  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      success: false,
      status: 'fail',
      message: 'Database validation failed.',
      errors: Object.values(error.errors).map((item) => ({
        field: item.path,
        message: item.message,
      })),
    });
    return;
  }

  // Invalid MongoDB ObjectId
  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      status: 'fail',
      message: `Invalid value for ${error.path}.`,
    });
    return;
  }

  // MongoDB duplicate-key errors
  const mongoError = error as Error & {
    code?: number;
    keyPattern?: Record<string, unknown>;
  };

  if (mongoError.code === 11000) {
    res.status(409).json({
      success: false,
      status: 'fail',
      message: 'This booking already exists.',
      fields: mongoError.keyPattern,
    });
    return;
  }

  // Unknown server errors
  res.status(500).json({
    success: false,
    status: 'error',
    message:
      process.env.NODE_ENV === 'development'
        ? error.message
        : 'Something went wrong. Please try again later.',
  });
};

export default errorMiddleware;
