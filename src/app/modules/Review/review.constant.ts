import type { ReviewStatus } from '@prisma/client';

export const reviewFilterableFields = [
  'searchTerm',
  'rating',
  'isPremium',
  'reviewStatus',
];

export const reviewSearchAbleFields = ['title'];

export const reviewStatusArray: ReviewStatus[] = [
  'PENDING',
  'PUBLISHED',
  'UNPUBLISHED',
];
