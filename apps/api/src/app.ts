import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import apiRouter from './routes/index.js';
import notFoundMiddleware from './middlewares/not-found.middleware.js';
import errorMiddleware from './middlewares/error.middleware.js';

import { env } from './config/env.js';

import { processRazorpayWebhook } from './modules/payments/payment.service.js';

const app = express();

// Security middleware
app.use(helmet());

// Cross-origin resource sharing
app.use(
  cors({
    origin: env.CLIENT_URL.replace(/\/$/, ''),
    credentials: true,
  }),
);

// Razorpay webhook must receive the original, unparsed body.
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res, next) => {
    try {
      const signature = req.header('x-razorpay-signature');

      if (!signature || !Buffer.isBuffer(req.body)) {
        res.status(400).json({
          success: false,
          message: 'Missing webhook signature or raw request body.',
        });
        return;
      }

      const result = await processRazorpayWebhook(
        req.body,
        signature,
      );

      res.status(200).json({
        success: true,
        message: 'Webhook processed successfully.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
);

// Parse regular incoming requests
app.use(express.json());
app.use(cookieParser());

// Basic API health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Event Marketplace API is running.',
  });
});

// Register API routes
app.use('/api', apiRouter);

// Handle unknown routes
app.use(notFoundMiddleware);

// Centralized error handler
app.use(errorMiddleware);

export default app;
