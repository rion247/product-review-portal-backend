import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { MetaService } from './meta.service';

const getAllMetaData = catchAsync(async (req: Request, res: Response) => {
  const userInfo = req.user;

  const result = await MetaService.getAllMetaDataFromDB(userInfo);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Meta Data are retrived successfully',
    data: result,
  });
});

export const MetaController = {
  getAllMetaData,
};
