import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import config from '../../config';
import { AuthService } from './auth.service';

const login = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;

  const result = await AuthService.loginInToDB(payload);

  res.cookie('refreshToken', result?.refreshToken, {
    secure: config.NODE_ENV === 'production',
    httpOnly: true,
  });

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Login successfully!!!',
    data: {
      accessToken: result?.accessToken,
      refreshToken: result?.refreshToken,
    },
  });
});

const refreshToken = catchAsync(async (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;

  console.log('COOKIE:', req.cookies);
  console.log('AUTHORIZATION:', req.headers.authorization);
  console.log('BODY:', req.body);

  const result = await AuthService.refreshTokenFromDB(refreshToken);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Access token is retrived successfully!!!',
    data: {
      accessToken: result?.accessToken,
    },
  });
});

const changePassword = catchAsync(async (req: Request, res: Response) => {
  const accountInformation = req.user;
  const passwordData = req.body;

  const result = await AuthService.changePasswordInToDB(
    accountInformation,
    passwordData,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Password changed successfully!!!',
    data: result,
  });
});

const forgetPassword = catchAsync(async (req: Request, res: Response) => {
  const accountInformation = req.user;
  const passwordData = req.body;

  const result = await AuthService.changePasswordInToDB(
    accountInformation,
    passwordData,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Forget Password Link is retrived successfully!!!',
    data: result,
  });
});

const resetPassword = catchAsync(async (req: Request, res: Response) => {
  const token = req.headers.authorization;

  const payload = req.body;

  const result = await AuthService.resetPasswordInToDB(
    payload,
    token as string,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Password changed successfully!!!',
    data: result,
  });
});

export const AuthController = {
  login,
  refreshToken,
  changePassword,
  forgetPassword,
  resetPassword,
};
