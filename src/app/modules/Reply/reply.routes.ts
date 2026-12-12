import { UserRole } from '@prisma/client';
import express from 'express';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { ReplyController } from './reply.controller';
import { ReplyValidationSchemas } from './reply.validation';

const router = express.Router();

router.post(
  '/create-reply/:commentId',
  auth(UserRole.ADMIN, UserRole.USER),
  validateRequest(ReplyValidationSchemas.replyValidationSchemaForCreate),
  ReplyController.createReply,
);

router.patch(
  '/:id',
  auth(UserRole.ADMIN, UserRole.USER),
  validateRequest(ReplyValidationSchemas.replyValidationSchemaForUpdate),
  ReplyController.updateReply,
);

router.delete(
  '/:id',
  auth(UserRole.ADMIN, UserRole.USER),
  ReplyController.deleteReply,
);

export const ReplyRoutes = router;
