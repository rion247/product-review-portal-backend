import { UserRole } from '@prisma/client';
import express from 'express';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { CommentController } from './comment.controller';
import { CommentValidationSchemas } from './comment.validation';

const router = express.Router();

router.post(
  '/create-comment/:reviewId',
  auth(UserRole.USER),
  validateRequest(CommentValidationSchemas.commentValidationSchemaForCreate),
  CommentController.createComment,
);

router.get(
  '/my-comment',
  auth(UserRole.USER),
  CommentController.getMyAllComment,
);

router.patch(
  '/:id',
  auth(UserRole.USER),
  validateRequest(CommentValidationSchemas.commentValidationSchemaForUpdate),
  CommentController.updateComment,
);

router.delete('/:id', auth(UserRole.USER), CommentController.deleteComment);

router.get(
  '/:reviewId',
  auth(UserRole.ADMIN, UserRole.USER),
  CommentController.getAllCommentByReviewId,
);

export const CommentRoutes = router;
