import { UserRole } from '@prisma/client';
import express from 'express';
import auth from '../../middlewares/auth';
import { PaymentController } from './payment.controller';

const router = express.Router();

router.post(
  '/create-payment/:reviewId',
  auth(UserRole.USER),
  PaymentController.createPayment,
);

router.get('/ipn', auth(UserRole.USER), PaymentController.paymentValidation);

router.get(
  '/my-payment',
  auth(UserRole.USER),
  PaymentController.getMyAllPayment,
);

router.get(
  '/review-payment/:reviewId',
  auth(UserRole.ADMIN),
  PaymentController.getAllPaymentByReview,
);

router.get(
  '/:transactionId',
  auth(UserRole.ADMIN),
  PaymentController.getSinglePayment,
);

router.get('/', auth(UserRole.ADMIN), PaymentController.getAllPayment);

export const PaymentRoutes = router;
