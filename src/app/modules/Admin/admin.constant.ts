import type { Gender } from '@prisma/client';

export const genderArray: Gender[] = ['MALE', 'FEMALE'];

export const adminFilterableFields = [
  'searchTerm',
  'gender',
  'contactNumber',
  'email',
];

export const adminSearchAbleFields = ['email', 'gender'];
