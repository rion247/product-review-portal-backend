import z from 'zod';
import { reviewStatusArray } from './review.constant';

const reviewValidationSchemaForCreate = z.object({
  body: z.object({
    title: z
      .string('Review Title must be a string')
      .nonempty('Review Title is required'),
    description: z
      .string('Review Description must be a string')
      .nonempty('Review Description is required'),
    rating: z.number('Rating is required'),
    purchaseSource: z
      .string('Purchase Source must be a string')
      .nonempty('Purchase Source is required')
      .optional(),
    price: z.number('Price must be a number').positive().optional(),
    categoryId: z
      .string('Category ID must be a string')
      .nonempty('Category ID is required'),
  }),
});

const reviewValidationSchemaForUpdate = z.object({
  body: z
    .object({
      title: z
        .string('Review Title must be a string')
        .nonempty('Review Title is required')
        .optional(),
      description: z
        .string('Review Description must be a string')
        .nonempty('Review Description is required')
        .optional(),
      rating: z.number('Rating is required').optional(),
      purchaseSource: z
        .string('Purchase Source must be a string')
        .nonempty('Purchase Source is required')
        .optional(),
      price: z.number('Price must be a number').positive().optional(),
      categoryId: z
        .string('Category ID must be a string')
        .nonempty('Category ID is required')
        .optional(),
    })
    .optional(),
});

const reviewValidationSchemaForChangeReviewStatus = z.object({
  body: z
    .object({
      reviewStatus: z.enum(
        [...reviewStatusArray] as [string, ...string[]],
        'Review Status is required',
      ),
      moderationReason: z
        .string('Moderation Reason must be a string')
        .nonempty('Moderation Reason is required')
        .optional(),
    })
    .strict(),
});

export const ReviewValidationSchemas = {
  reviewValidationSchemaForCreate,
  reviewValidationSchemaForUpdate,
  reviewValidationSchemaForChangeReviewStatus,
};
