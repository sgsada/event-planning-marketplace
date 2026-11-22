
import { Router } from 'express';

import {
  createEnquiry,
  getMyEnquiries,
  getEnquiry,
  closeMyEnquiry,
} from './enquiry.controller.js';
import authMiddleware from '../../middlewares/auth.middleware.js';

const enquiryRouter = Router();

enquiryRouter.use(authMiddleware);

enquiryRouter.post('/', createEnquiry);
enquiryRouter.get('/', getMyEnquiries);
enquiryRouter.get('/:id', getEnquiry);
enquiryRouter.patch('/:id/close', closeMyEnquiry);

export default enquiryRouter;
