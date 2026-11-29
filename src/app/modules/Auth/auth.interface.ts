import type { USER_ROLE } from './auth.constant';

export type TUser_Role = keyof typeof USER_ROLE;

export type TLoginPayload = {
  email: string;
  password: string;
};

export type TChangePasswordPayload = {
  oldPassword: string;
  newPassword: string;
};
