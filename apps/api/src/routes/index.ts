
import { Router } from 'express';
import authRouter from '../modules/auth/auth.routes.js';
import eventRouter from '../modules/events/event.routes.js';
import enquiryRouter from '../modules/enquiries/enquiry.routes.js';
import organizerRouter from '../modules/organizers/organizer.routes.js';
import organizerServiceRouter from '../modules/organizer-services/organizer-service.routes.js';
import quotationRouter from '../modules/quotations/quotation.routes.js';
import bookingRouter from '../modules/bookings/booking.routes.js';
import paymentRouter from '../modules/payments/payment.routes.js';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/events', eventRouter);
apiRouter.use('/enquiries', enquiryRouter);
apiRouter.use('/organizers', organizerRouter);
apiRouter.use('/organizer-services', organizerServiceRouter);
apiRouter.use('/quotations', quotationRouter);
apiRouter.use('/bookings', bookingRouter);
apiRouter.use('/payments', paymentRouter);

export default apiRouter;
