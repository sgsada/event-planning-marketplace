
import { Router } from 'express';
import authMiddleware from '../../middlewares/auth.middleware.js';

import {
  createMyPaymentOrder,
  verifyMyPayment,
  reconcileMyCapturedPayment,
} from './payment.controller.js';

const paymentRouter = Router();

paymentRouter.use(authMiddleware);

paymentRouter.post('/create-order', createMyPaymentOrder);
paymentRouter.post('/verify', verifyMyPayment);
paymentRouter.post('/reconcile', reconcileMyCapturedPayment);

export default paymentRouter;
