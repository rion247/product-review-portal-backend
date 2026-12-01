import { UserRole } from '@prisma/client';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { upload } from '../../../utils/sendImageToCloudinary';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { UserController } from './user.controller';
import { UserValidationSchemas } from './user.validation';

const router = express.Router();

router.patch(
  '/update-profile',
  auth(UserRole.USER),
  upload.single('file'),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = JSON.parse(req.body.data);
    next();
  },
  validateRequest(UserValidationSchemas.userValidationSchemaForUpdateProfile),
  UserController.updateProfile,
);

router.delete(
  '/soft-delete/:id',
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
  UserController.softDeleteUser,
);

router.get('/:id', UserController.getSingleUser);

router.get('/', UserController.getAllUser);

export const UserRoutes = router;
