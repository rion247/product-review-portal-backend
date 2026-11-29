import { UserRole } from '@prisma/client';
import express from 'express';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { AuthController } from './auth.controller';
import { AuthValidationSchemas } from './auth.validation';

const router = express.Router();

router.post(
  '/login',
  validateRequest(AuthValidationSchemas.authValidationSchemaforLogIn),
  AuthController.login,
);

router.post(
  '/refresh-tokken',
  validateRequest(AuthValidationSchemas.authValidationSchemaforRefreshToken),
  AuthController.refreshToken,
);

router.post(
  '/change-password',
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.USER),
  validateRequest(AuthValidationSchemas.authValidationSchemaforChangePassword),
  AuthController.changePassword,
);

router.post(
  '/forget-password',
  validateRequest(AuthValidationSchemas.authValidationSchemaforForgetPassword),
  AuthController.forgetPassword,
);

router.post(
  '/reset-password',
  validateRequest(AuthValidationSchemas.authValidationSchemaforResetPassword),
  AuthController.resetPassword,
);

export const AuthRoutes = router;
