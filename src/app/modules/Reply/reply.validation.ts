import z from 'zod';

const replyValidationSchemaForCreate = z.object({
  body: z.object({
    replyContent: z
      .string('Reply content must be a string')
      .nonempty('Reply content is required'),
  }),
});

const replyValidationSchemaForUpdate = z.object({
  body: z
    .object({
      replyContent: z
        .string('Reply content must be a string')
        .nonempty('Reply content is required'),
    })
    .loose()
    .superRefine((data, ctx) => {
      if ('commentId' in data) {
        ctx.addIssue({
          code: 'custom',
          path: ['commentId'],
          message: 'Comment Id can not be updated',
        });
      }

      if ('email' in data) {
        ctx.addIssue({
          code: 'custom',
          path: ['email'],
          message: 'Email can not be updated',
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

export const ReplyValidationSchemas = {
  replyValidationSchemaForCreate,
  replyValidationSchemaForUpdate,
};
