import { UserStatus } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import type { JwtPayload, Secret, SignOptions } from 'jsonwebtoken';
import {
  JwtHelpers,
  type TAccountInformationForJWT,
} from '../../../helpers/jwtHelper';
import prisma from '../../../shared/prisma';
import sendEmail from '../../../utils/sendEmail';
import config from '../../config';
import APIError from '../../errors/APIError';
import type { TChangePasswordPayload, TLoginPayload } from './auth.interface';
import { isUserPasswordMatched, passwordHashed } from './auth.utils';

const loginInToDB = async (payload: TLoginPayload) => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email: payload?.email,
      status: UserStatus.ACTIVE,
    },
  });

  const isPasswordMatched = await isUserPasswordMatched(
    payload?.password,
    accountData?.password,
  );

  if (!isPasswordMatched) {
    throw new APIError(StatusCodes.BAD_REQUEST, 'Sorry! Wrong Password!!!');
  }

  const accountInformationforJWT: TAccountInformationForJWT = {
    email: accountData?.email,
    role: accountData?.role,
  };

  const accessToken = JwtHelpers.tokenGenerator(
    accountInformationforJWT,
    config.jwt_access_secret as Secret,
    config.jwt_access_expires_in as NonNullable<SignOptions['expiresIn']>,
  );

  const refreshToken = JwtHelpers.tokenGenerator(
    accountInformationforJWT,
    config.jwt_refresh_secret as Secret,
    config.jwt_refresh_expires_in as NonNullable<SignOptions['expiresIn']>,
  );

  return { accessToken, refreshToken };
};

const refreshTokenFromDB = async (token: string) => {
  let decoded;
  try {
    decoded = JwtHelpers.verifyToken(
      token,
      config.jwt_refresh_secret as Secret,
    );
  } catch (err) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Sorry!!! You are not authorized!!!',
    );
  }

  const { email } = decoded;

  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email,
      status: UserStatus.ACTIVE,
    },
  });

  const accountInformationforJWT: TAccountInformationForJWT = {
    email: accountData?.email,
    role: accountData?.role,
  };

  const accessToken = JwtHelpers.tokenGenerator(
    accountInformationforJWT,
    config.jwt_access_secret as Secret,
    config.jwt_access_expires_in as NonNullable<SignOptions['expiresIn']>,
  );

  return {
    accessToken,
  };
};

const changePasswordInToDB = async (
  userInfo: JwtPayload,
  payload: TChangePasswordPayload,
) => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      status: UserStatus.ACTIVE,
    },
  });

  const isPasswordMatched = await isUserPasswordMatched(
    payload?.oldPassword,
    accountData?.password,
  );

  if (!isPasswordMatched) {
    throw new APIError(StatusCodes.BAD_REQUEST, 'Sorry! Wrong Password!!!');
  }

  const hashPassword = await passwordHashed(payload?.newPassword);

  await prisma.account.update({
    where: {
      email: accountData?.email,
    },
    data: {
      password: hashPassword,
      passwordChangedAt: new Date(),
    },
  });

  return {
    message: 'Password changed successfully!!!',
  };
};

const generateForgetPasswordLink = async (email: string) => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email,
      status: UserStatus.ACTIVE,
    },
  });

  const accountInformationforJWT: TAccountInformationForJWT = {
    email: accountData?.email,
    role: accountData?.role,
  };

  const resetToken = JwtHelpers.tokenGenerator(
    accountInformationforJWT,
    config.jwt_refresh_secret as Secret,
    config.jwt_reset_password_expires_in as NonNullable<
      SignOptions['expiresIn']
    >,
  );

  const forgetPasswordLink = `${config.reset_password_ui_link}?id=${accountData?.id}&token=${resetToken}`;

  const html = `<div><p>Dear ${accountData?.role}</p>
  <p>Click the button below to reset your password.</p>

 <a
    href="${forgetPasswordLink}"
    style="
      display:inline-block;
      padding:12px 24px;
      background:#2563eb;
      color:#ffffff;
      text-decoration:none;
      border-radius:6px;
      font-weight:bold;
    "
  >
    Reset Password
  </a>
  </div>`;

  sendEmail(accountData?.email, html);

  return {
    message: 'Forget Password Link is retrived successfully!!!',
  };
};

const resetPasswordInToDB = async (
  payload: { id: string; password: string },
  token: string,
) => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      id: payload?.id,
      status: UserStatus.ACTIVE,
    },
  });

  const decoded = JwtHelpers.verifyToken(
    token,
    config.jwt_refresh_secret as Secret,
  );

  if (accountData?.email !== decoded.email) {
    throw new APIError(
      StatusCodes.FORBIDDEN,
      'Sorry! You are not authorized!!!',
    );
  }

  const hashedPassword = await passwordHashed(payload?.password);

  await prisma.account.update({
    where: {
      email: accountData?.email,
    },
    data: {
      password: hashedPassword,
      passwordChangedAt: new Date(),
    },
  });

  return null;
};

export const AuthService = {
  loginInToDB,
  refreshTokenFromDB,
  changePasswordInToDB,
  generateForgetPasswordLink,
  resetPasswordInToDB,
};
