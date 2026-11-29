import z from 'zod';

const authValidationSchemaforLogIn = z.object({
  body: z.object({
    email: z.string('Email must be a string').nonempty('Email is required'),

    password: z
      .string('Password must be a string')
      .nonempty('Password is required'),
  }),
});

const authValidationSchemaforChangePassword = z.object({
  body: z.object({
    oldPassword: z
      .string('Old Password must be a string')
      .nonempty('Old Password is required'),

    newPassword: z
      .string('New Password must be a string')
      .nonempty('New Password is required'),
  }),
});

const authValidationSchemaforRefreshToken = z.object({
  cookies: z.object({
    refreshToken: z
      .string('Refresh Token must be a string')
      .nonempty('Refresh Token is required'),
  }),
});

const authValidationSchemaforForgetPassword = z.object({
  body: z.object({
    email: z.string('Email must be a string').nonempty('Email is required'),
  }),
});

const authValidationSchemaforResetPassword = z.object({
  body: z.object({
    email: z.string('Email must be a string').nonempty('Email is required'),
    password: z
      .string('Password must be a string')
      .nonempty('Password is required'),
  }),
});

export const AuthValidationSchemas = {
  authValidationSchemaforLogIn,
  authValidationSchemaforChangePassword,
  authValidationSchemaforRefreshToken,
  authValidationSchemaforForgetPassword,
  authValidationSchemaforResetPassword,
};
