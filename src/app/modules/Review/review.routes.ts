import { UserRole } from '@prisma/client';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { upload } from '../../../utils/sendImageToCloudinary';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { ReviewController } from './review.controller';
import { ReviewValidationSchemas } from './review.validation';

const router = express.Router();

router.post(
  '/create-review',
  upload.array('files', 3),
  auth(UserRole.ADMIN, UserRole.USER),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = JSON.parse(req.body.data);
    next();
  },
  validateRequest(ReviewValidationSchemas.reviewValidationSchemaForCreate),
  ReviewController.createReview,
);

router.get(
  '/admin',
  auth(UserRole.ADMIN),
  ReviewController.getAllReviewForAdmin,
);

router.get(
  '/my-review',
  auth(UserRole.ADMIN, UserRole.USER),
  ReviewController.getMyAllReview,
);

router.patch(
  '/:id',
  upload.array('files', 3),
  auth(UserRole.ADMIN, UserRole.USER),
  (req: Request, res: Response, next: NextFunction) => {
    if (req.body.data) {
      req.body = JSON.parse(req.body.data);
    }
    next();
  },
  validateRequest(ReviewValidationSchemas.reviewValidationSchemaForUpdate),
  ReviewController.updateReview,
);

router.patch(
  '/change-review-status/:id',
  auth(UserRole.ADMIN),
  validateRequest(
    ReviewValidationSchemas.reviewValidationSchemaForChangeReviewStatus,
  ),
  ReviewController.changeReviewStatus,
);

router.delete(
  '/:id',
  auth(UserRole.ADMIN, UserRole.USER),
  ReviewController.softDeleteReview,
);

router.get(
  '/:id',
  auth(UserRole.ADMIN, UserRole.USER),
  ReviewController.getSingleReviewById,
);

router.get('/', ReviewController.getAllReview);

export const ReviewRoutes = router;
