import {
  PaymentStatus,
  ReviewStatus,
  UserRole,
  UserStatus,
} from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import type { JwtPayload } from 'jsonwebtoken';
import prisma from '../../../shared/prisma';
import APIError from '../../errors/APIError';
import type { TInitiatePayment, TName } from './payment.interface';
import { checkPaymentValidation, initiatePayment } from './payment.utils';

const createPaymentInToDB = async (reviewId: string, userInfo: JwtPayload) => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      status: UserStatus.ACTIVE,
      role: UserRole.USER,
    },
  });

  const reviewData = await prisma.review.findUniqueOrThrow({
    where: {
      id: reviewId,
      reviewStatus: ReviewStatus.PUBLISHED,
      isDeleted: false,
      isPremium: true,
    },
    include: {
      category: true,
    },
  });

  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: accountData?.email,
      isDeleted: false,
    },
  });

  const modifiedDataForPayment = {
    reviewId: reviewData?.id,
    userId: userData?.id,
    amount: reviewData?.price as number,
  };

  const createPayment = await prisma.payment.create({
    data: { ...modifiedDataForPayment },
  });

  if (!createPayment?.transactionId) {
    throw new APIError(StatusCodes.BAD_REQUEST, 'Payment Failed');
  }

  const modifiedDataForInitiatePayment: TInitiatePayment = {
    amount: reviewData?.price as number,
    transactionId: createPayment?.transactionId,
    name: userData?.name as TName,
    email: accountData?.email,
    address: userData?.address,
    contactNumber: userData?.contactNumber,
    product_name: reviewData?.title,
    product_category: reviewData?.category?.name,
  };

  const paymentInitiate = await initiatePayment(modifiedDataForInitiatePayment);

  return { paymentURL: paymentInitiate?.GatewayPageURL };
};

const paymentValidationFromDB = async (query: any) => {
  if (!query || !query?.status || query?.status !== 'VALID') {
    throw new APIError(StatusCodes.BAD_REQUEST, 'Invalid Payment');
  }

  const response = await checkPaymentValidation(query);

  if (response?.status !== 'VALID') {
    throw new APIError(StatusCodes.BAD_REQUEST, 'Payment Failed');
  }

  console.log(response?.tran_id);

  // const response = query;

  const updatePaymentData = await prisma.payment.update({
    where: {
      transactionId: response?.tran_id,
    },
    data: { paymentStatus: PaymentStatus.PAID, paymentGatewayData: response },
  });

  if (updatePaymentData?.paymentStatus !== PaymentStatus.PAID) {
    throw new APIError(StatusCodes.BAD_REQUEST, 'Payment Failed');
  }

  return {
    message: 'Payment Success',
  };
};

const getAllPaymentFromDB = async () => {
  const result = await prisma.payment.findMany({
    where: {
      paymentStatus: PaymentStatus.PAID,
    },
    include: {
      review: true,
      user: true,
    },
  });

  return result;
};

const getSinglePaymentFromDB = async (id: string) => {
  const result = await prisma.payment.findUniqueOrThrow({
    where: {
      transactionId: id,
      paymentStatus: PaymentStatus.PAID,
    },
    include: {
      review: true,
      user: true,
    },
  });

  return result;
};

const getAllPaymentByReviewFromDB = async (reviewId: string) => {
  const reviewData = await prisma.review.findUniqueOrThrow({
    where: {
      id: reviewId,
    },
  });
  const result = await prisma.payment.findMany({
    where: {
      reviewId: reviewData?.id,
    },
    include: {
      review: true,
      user: true,
    },
  });

  return result;
};

const getMyAllPaymentFromDB = async (userInfo: JwtPayload) => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      status: UserStatus.ACTIVE,
      role: UserRole.USER,
    },
  });

  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: accountData?.email,
      isDeleted: false,
    },
  });

  const result = await prisma.payment.findMany({
    where: {
      userId: userData?.id,
    },
    include: {
      review: true,
      user: true,
    },
  });

  return result;
};

export const PaymentService = {
  createPaymentInToDB,
  paymentValidationFromDB,
  getAllPaymentFromDB,
  getSinglePaymentFromDB,
  getMyAllPaymentFromDB,
  getAllPaymentByReviewFromDB,
};
