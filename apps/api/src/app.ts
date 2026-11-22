
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import apiRouter from './routes/index.js';
import notFoundMiddleware from './middlewares/not-found.middleware.js';
import errorMiddleware from './middlewares/error.middleware.js';

const app = express();

// Security middleware
app.use(helmet());

// Cross-origin resource sharing
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }),
);

// Parse incoming requests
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
