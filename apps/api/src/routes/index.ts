
import { Router } from 'express';
import authRouter from '../modules/auth/auth.routes.js';
import eventRouter from '../modules/events/event.routes.js';
import enquiryRouter from '../modules/enquiries/enquiry.routes.js';

const apiRouter = Router();

// Authentication routes
apiRouter.use('/auth', authRouter);

// Birthday event routes
apiRouter.use('/events', eventRouter);

// Customer enquiry routes
apiRouter.use('/enquiries', enquiryRouter);

export default apiRouter;
