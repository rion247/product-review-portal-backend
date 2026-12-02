import z from 'zod';

const categoryValidationSchemaForCreate = z.object({
  body: z.object({
    name: z
      .string('Category name must be a string')
      .nonempty('Category name is required'),
  }),
});

const categoryValidationSchemaForUpdate = z.object({
  body: z
    .object({
      name: z
        .string('Category name must be a string')
        .nonempty('Category name is required')
        .optional(),
    })
    .loose()
    .superRefine((data, ctx) => {
      if ('adminId' in data) {
        ctx.addIssue({
          code: 'custom',
          path: ['adminId'],
          message: 'Admin Id can not be updated',
        });
      }
    }),
});

export const CategoryValidationSchemas = {
  categoryValidationSchemaForCreate,
  categoryValidationSchemaForUpdate,
};
