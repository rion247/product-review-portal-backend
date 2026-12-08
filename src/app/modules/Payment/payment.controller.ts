import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { PaymentService } from './payment.service';

const createPayment = catchAsync(async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  const userInfo = req.user;

  const result = await PaymentService.createPaymentInToDB(
    reviewId as string,
    userInfo,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Payment initiate Successfull!!!',
    data: result,
  });
});

const getAllPayment = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.getAllPaymentFromDB();

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Payment fetched successfully!!!',
    data: result,
  });
});

const getSinglePayment = catchAsync(async (req: Request, res: Response) => {
  const { transactionId } = req.params;

  const result = await PaymentService.getSinglePaymentFromDB(
    transactionId as string,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Payment data is retrieved successfully!!!',
    data: result,
  });
});

const paymentValidation = catchAsync(async (req: Request, res: Response) => {
  const query = req.query;

  const result = await PaymentService.paymentValidationFromDB(query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Payment validate successfully!!!',
    data: result,
  });
});

const getMyAllPayment = catchAsync(async (req: Request, res: Response) => {
  const userInfo = req.user;

  const result = await PaymentService.getMyAllPaymentFromDB(userInfo);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Payment fetched successfully!!!',
    data: result,
  });
});

const getAllPaymentByReview = catchAsync(
  async (req: Request, res: Response) => {
    const { reviewId } = req.params;

    const result = await PaymentService.getAllPaymentByReviewFromDB(
      reviewId as string,
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: 'Payment fetched successfully!!!',
      data: result,
    });
  },
);

export const PaymentController = {
  createPayment,
  getAllPayment,
  getSinglePayment,
  paymentValidation,
  getMyAllPayment,
  getAllPaymentByReview,
};
