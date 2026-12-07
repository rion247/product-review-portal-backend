import type { ReviewStatus } from '@prisma/client';

export type IReviewFilterRequest = {
  searchTerm?: string | undefined;
  rating?: number | undefined;
  isPremium?: boolean | undefined;
  reviewStatus?: ReviewStatus | undefined;
};
