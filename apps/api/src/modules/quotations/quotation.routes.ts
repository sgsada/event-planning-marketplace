
import { Router } from 'express';

import authMiddleware from '../../middlewares/auth.middleware.js';

import {
  createMyQuotation,
  createMyEventQuotation,
  getMyOrganizerQuotations,
  getMyCustomerQuotations,
  acceptMyQuotation,
  rejectMyQuotation,
} from './quotation.controller.js';

const quotationRouter = Router();

quotationRouter.use(authMiddleware);

// Organiser routes
quotationRouter.post('/', createMyQuotation);
quotationRouter.post('/event', createMyEventQuotation);
quotationRouter.get('/organizer', getMyOrganizerQuotations);

// Customer routes
quotationRouter.get('/customer', getMyCustomerQuotations);
quotationRouter.patch('/:id/accept', acceptMyQuotation);
quotationRouter.patch('/:id/reject', rejectMyQuotation);

export default quotationRouter;
