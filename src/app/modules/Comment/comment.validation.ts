import z from 'zod';

const commentValidationSchemaForCreate = z.object({
  body: z.object({
    content: z
      .string('Comment content must be a string')
      .nonempty('Comment content is required'),
  }),
});

const commentValidationSchemaForUpdate = z.object({
  body: z
    .object({
      content: z
        .string('Comment content must be a string')
        .nonempty('Comment content is required'),
    })
    .loose()
    .superRefine((data, ctx) => {
      if ('reviewId' in data) {
        ctx.addIssue({
          code: 'custom',
          path: ['reviewId'],
          message: 'Review Id can not be updated',
        });
      }

      if ('userId' in data) {
        ctx.addIssue({
          code: 'custom',
          path: ['userId'],
          message: 'User Id can not be updated',
        });
      }

      if ('isDeleted' in data) {
        ctx.addIssue({
          code: 'custom',
          path: ['isDeleted'],
          message: 'isDeleted can not be updated',
        });
      }
    }),
});

export const CommentValidationSchemas = {
  commentValidationSchemaForCreate,
  commentValidationSchemaForUpdate,
};
