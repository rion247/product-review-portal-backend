import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { ReplyService } from './reply.service';

const createReply = catchAsync(async (req: Request, res: Response) => {
  const { commentId } = req.params;
  const accountInfo = req.user;
  const replyPayload = req.body;

  const result = await ReplyService.createReplyInToDB(
    commentId as string,
    accountInfo,
    replyPayload,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Reply created successfully!!!',
    data: result,
  });
});

const updateReply = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const accountInfo = req.user;
  const updateReplyPayload = req.body;

  const result = await ReplyService.updateReplyInToDB(
    id as string,
    accountInfo,
    updateReplyPayload,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Reply updated successfully!!!',
    data: result,
  });
});

const deleteReply = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const accountInfo = req.user;

  const result = await ReplyService.deleteReplyFromDB(
    id as string,
    accountInfo,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Reply deleted successfully!!!',
    data: result,
  });
});

export const ReplyController = {
  createReply,
  updateReply,
  deleteReply,
};
