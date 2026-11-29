
import { Router } from 'express';

import {
  createEnquiry,
  getMyEnquiries,
  getEnquiry,
  closeMyEnquiry,
  getMyOrganizerEnquiries,
  respondToMyEnquiry,
} from './enquiry.controller.js';

import authMiddleware from '../../middlewares/auth.middleware.js';

const enquiryRouter = Router();

enquiryRouter.use(authMiddleware);

// Customer routes
enquiryRouter.post('/', createEnquiry);
enquiryRouter.get('/', getMyEnquiries);
enquiryRouter.patch('/:id/close', closeMyEnquiry);

// Organizer routes
enquiryRouter.get('/organizer', getMyOrganizerEnquiries);
enquiryRouter.post('/:id/respond', respondToMyEnquiry);

// Customer: Get individual enquiry
enquiryRouter.get('/:id', getEnquiry);

export default enquiryRouter;
