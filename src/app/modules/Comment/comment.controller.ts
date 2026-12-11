import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { CommentService } from './comment.service';

const createComment = catchAsync(async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  const accountInfo = req.user;
  const commentPayload = req.body;

  const result = await CommentService.createCommentInToDB(
    reviewId as string,
    accountInfo,
    commentPayload,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Comment created successfully!!!',
    data: result,
  });
});

const getAllCommentByReviewId = catchAsync(
  async (req: Request, res: Response) => {
    const { reviewId } = req.params;
    const accountInfo = req.user;

    const result = await CommentService.getAllCommentByReviewIdFromDB(
      reviewId as string,
      accountInfo,
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: 'Comment fetched successfully!!!',
      data: result,
    });
  },
);

const getMyAllComment = catchAsync(async (req: Request, res: Response) => {
  const accountInfo = req.user;

  const result = await CommentService.getMyAllCommentFromDB(accountInfo);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Comment fetched successfully!!!',
    data: result,
  });
});

const updateComment = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const accountInfo = req.user;
  const updateCommentPayload = req.body;

  const result = await CommentService.updateCommentInToDB(
    id as string,
    accountInfo,
    updateCommentPayload,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Comment updated successfully!!!',
    data: result,
  });
});

const deleteComment = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const accountInfo = req.user;

  const result = await CommentService.deleteCommentFromDB(
    id as string,
    accountInfo,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Comment deleted successfully!!!',
    data: result,
  });
});

export const CommentController = {
  createComment,
  getAllCommentByReviewId,
  getMyAllComment,
  updateComment,
  deleteComment,
};
