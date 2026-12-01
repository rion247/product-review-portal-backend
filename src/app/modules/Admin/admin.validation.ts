import z from 'zod';
import { genderArray } from './admin.constant';

const nameValidationSchemaForCreate = z.object({
  firstName: z
    .string('First Name must be a string')
    .nonempty('First Name is required'),
  middleName: z.string('Middle Name must be a string').optional(),
  lastName: z
    .string('Last Name must be a string')
    .nonempty('Last Name is required'),
});

const adminValidationSchemaForCreate = z.object({
  body: z.object({
    password: z
      .string('Password must be a string')
      .nonempty('Password is required'),
    admin: z.object({
      name: nameValidationSchemaForCreate,
      email: z.string('Email must be a string').nonempty('Email is required'),
      gender: z.enum(
        [...genderArray] as [string, ...string[]],
        'Gender is required',
      ),
      address: z
        .string('Address must be a string')
        .nonempty('Address is required'),
      contactNumber: z
        .string('Contact Number must be a string')
        .nonempty('Contact Number is required'),
      profilePhoto: z
        .string('Profile Photo must be a string')
        .nonempty('Profile Photo is required')
        .optional(),
    }),
  }),
});

const nameValidationSchemaForUpdateProfile = z
  .object({
    firstName: z
      .string('First Name must be a string')
      .nonempty('First Name is required')
      .optional(),
    middleName: z.string('Middle Name must be a string').optional(),
    lastName: z
      .string('Last Name must be a string')
      .nonempty('Last Name is required')
      .optional(),
  })
  .optional();

const adminValidationSchemaForUpdateProfile = z
  .object({
    body: z.object({
      name: nameValidationSchemaForUpdateProfile,
      gender: z
        .enum(
          [...genderArray] as [string, ...string[]],
          'Gender must be a string',
        )
        .optional(),
      address: z
        .string('Address must be a string')
        .nonempty('Address is required')
        .optional(),
      contactNumber: z
        .string('Contact Number must be a string')
        .nonempty('Contact Number is required')
        .optional(),
      profilePhoto: z
        .string('Profile Photo must be a string')
        .nonempty('Profile Photo is required')
        .optional(),
    }),
  })
  .loose()
  .superRefine((data, ctx) => {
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
  });

export const AdminValidationSchemas = {
  adminValidationSchemaForUpdateProfile,
  adminValidationSchemaForCreate,
};
