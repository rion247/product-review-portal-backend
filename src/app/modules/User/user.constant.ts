import type { Gender } from '@prisma/client';

export const genderArray: Gender[] = ['MALE', 'FEMALE'];

export const userFilterAbleFields = [
  'searchTerm',
  'gender',
  'contactNumber',
  'email',
];

export const userSearchAbleFields = ['gender', 'email'];
