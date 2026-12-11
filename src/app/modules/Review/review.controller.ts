import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import type { TFile } from '../../interfaces/file';
import { reviewFilterableFields } from './review.constant';
import { ReviewService } from './review.service';

const createReview = catchAsync(async (req: Request, res: Response) => {
  const userInfo = req.user;
  const files = req.files as TFile[];
  const payload = req.body;

  const result = await ReviewService.createReviewInToDB(
    userInfo,
    files,
    payload,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Review created successfully!!!',
    data: result,
  });
});

const getAllReviewForAdmin = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, reviewFilterableFields);
  const options = pick(req.query, ['page', 'limit', 'sortBy', 'sortOrder']);

  const result = await ReviewService.getAllReviewForAdminFromDB(
    filters,
    options,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Review fetched successfully!!!',
    meta: result?.meta,
    data: result?.data,
  });
});

const getAllReview = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, reviewFilterableFields);
  const options = pick(req.query, ['page', 'limit', 'sortBy', 'sortOrder']);

  const result = await ReviewService.getAllReviewFromDB(filters, options);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Review fetched successfully!!!',
    meta: result?.meta,
    data: result?.data,
  });
});

const getMyAllReview = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, reviewFilterableFields);
  const options = pick(req.query, ['page', 'limit', 'sortBy', 'sortOrder']);

  const accountInfo = req.user;

  const result = await ReviewService.getMyAllReviewFromDB(
    filters,
    options,
    accountInfo,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Review fetched successfully!!!',
    meta: result?.meta,
    data: result?.data,
  });
});

const getSingleReviewById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const accountInfo = req.user;

  const result = await ReviewService.getSingleReviewByIdFromDB(
    id as string,
    accountInfo,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Review is fetched successfully!!!',
    data: result,
  });
});

const softDeleteReview = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const accountInfo = req.user;

  const result = await ReviewService.softDeleteReviewFromDB(
    id as string,
    accountInfo,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Review is deleted successfully!!!',
    data: result,
  });
});

const updateReview = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userInfo = req.user;
  const files = req.files as TFile[];
  const payload = req.body;

  const result = await ReviewService.updateReviewInToDB(
    id as string,
    userInfo,
    files,
    payload,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Review is updated successfully!!!',
    data: result,
  });
});

const changeReviewStatus = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const payload = req.body;

  const result = await ReviewService.changeReviewStatusInToDB(
    id as string,
    payload,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Review Status is changed successfully!!!',
    data: result,
  });
});

export const ReviewController = {
  createReview,
  getAllReviewForAdmin,
  getAllReview,
  getSingleReviewById,
  softDeleteReview,
  updateReview,
  changeReviewStatus,
  getMyAllReview,
};
