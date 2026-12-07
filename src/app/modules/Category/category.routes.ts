import { UserRole } from '@prisma/client';
import express from 'express';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { CategoryController } from './category.controller';
import { CategoryValidationSchemas } from './category.validation';

const router = express.Router();

router.post(
  '/create-category',
  auth(UserRole.ADMIN),
  validateRequest(CategoryValidationSchemas.categoryValidationSchemaForCreate),
  CategoryController.createCategory,
);

router.patch(
  '/:id',
  auth(UserRole.ADMIN),
  validateRequest(CategoryValidationSchemas.categoryValidationSchemaForUpdate),
  CategoryController.updateCategory,
);

router.delete(
  '/:id',
  auth(UserRole.ADMIN),
  CategoryController.softDeleteCategory,
);

router.get('/:id', CategoryController.getSingleCategory);

router.get('/', CategoryController.getAllCategory);

export const CategoryRoutes = router;
