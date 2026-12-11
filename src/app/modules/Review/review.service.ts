import {
  PaymentStatus,
  Prisma,
  ReviewStatus,
  UserRole,
  UserStatus,
  type Review,
} from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import type { JwtPayload } from 'jsonwebtoken';
import { PaginationHelper } from '../../../helpers/paginationHelper';
import prisma from '../../../shared/prisma';
import { sendImageToCloudinary } from '../../../utils/sendImageToCloudinary';
import APIError from '../../errors/APIError';
import type { TFile } from '../../interfaces/file';
import type { IPaginationOptions } from '../../interfaces/pagination';
import { reviewSearchAbleFields } from './review.constant';
import type { IReviewFilterRequest } from './review.interface';

const createReviewInToDB = async (
  userInfo: JwtPayload,
  files: TFile[],
  payload: Review,
) => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      status: UserStatus.ACTIVE,
    },
  });

  if (userInfo.role === UserRole.ADMIN) {
    await prisma.admin.findUniqueOrThrow({
      where: {
        email: accountData?.email,
        isDeleted: false,
      },
    });
  }

  if (userInfo.role === UserRole.USER) {
    await prisma.user.findUniqueOrThrow({
      where: {
        email: accountData?.email,
        isDeleted: false,
      },
    });
  }

  if (payload?.isPremium && accountData?.role !== UserRole.ADMIN) {
    throw new APIError(
      StatusCodes.UNAUTHORIZED,
      'Sorry! You are not authorized!!!',
    );
  }

  if (files.length > 0) {
    const uploadedImages: string[] = [];

    for (const file of files) {
      const path = file?.path;
      const imageName = `${payload?.title}-${Math.floor(10 + Math.random() * 90)}`;

      const { secure_url } = await sendImageToCloudinary(imageName, path);

      uploadedImages.push(secure_url as string);
    }

    payload.images = uploadedImages;
  }

  const categoryData = await prisma.category.findUniqueOrThrow({
    where: {
      id: payload?.categoryId,
      isDeleted: false,
    },
  });

  const modifiedReviewDataforBackEnd = {
    title: payload?.title,
    description: payload?.description,
    rating: payload?.rating,
    purchaseSource: payload?.purchaseSource || null,
    images: payload?.images,
    isPremium: payload?.isPremium || false,
    price: payload?.isPremium ? payload?.price : 0,
    reviewStatus:
      accountData.role === UserRole.ADMIN
        ? ReviewStatus.PUBLISHED
        : ReviewStatus.PENDING,
    categoryId: categoryData?.id,
    email: accountData?.email,
  };

  const result = await prisma.review.create({
    data: { ...modifiedReviewDataforBackEnd },
  });

  return result;
};

const getAllReviewForAdminFromDB = async (
  query: IReviewFilterRequest,
  options: IPaginationOptions,
) => {
  const { searchTerm, ...filterData } = query;

  const { page, limit, skip } = PaginationHelper.calculatePagination(options);

  const andConditions: Prisma.ReviewWhereInput[] = [];

  if (searchTerm) {
    andConditions.push({
      OR: reviewSearchAbleFields.map((field) => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }

  if (Object.keys(filterData).length > 0) {
    andConditions.push({
      AND: Object.keys(filterData).map((key) => {
        let value = (filterData as any)[key];

        if (value === 'true') {
          value = true;
        } else if (value === 'false') {
          value = false;
        }
        return {
          [key]: {
            equals: value,
          },
        };
      }),
    });
  }

  andConditions.push({
    isDeleted: false,
  });

  const whereCondition: Prisma.ReviewWhereInput =
    andConditions?.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.review.findMany({
    where: whereCondition,
    include: {
      category: true,
      account: {
        include: {
          user: true,
          admin: true,
        },
      },
      comments: true,
    },
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? {
            [options.sortBy]: options.sortOrder,
          }
        : { createdAt: 'desc' },
  });

  const formattedResult = result.map((review) => {
    const account = review.account;

    const author =
      account.role === UserRole.USER ? account.user : account.admin;

    return {
      ...review,
      authorInfo: {
        email: account.email,
        role: account.role,
        status: account.status,
        name: {
          firstName: (author?.name as any)?.firstName,
          middleName: (author?.name as any)?.middleName,
          lastName: (author?.name as any)?.lastName,
        },
        profile: author,
      },
      account: undefined,
    };
  });

  const total = await prisma.review.count({
    where: whereCondition,
  });

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: formattedResult,
  };
};

const getAllReviewFromDB = async (
  query: IReviewFilterRequest,
  options: IPaginationOptions,
) => {
  const { searchTerm, ...filterData } = query;

  const { page, limit, skip } = PaginationHelper.calculatePagination(options);

  const andConditions: Prisma.ReviewWhereInput[] = [];

  if (searchTerm) {
    andConditions.push({
      OR: reviewSearchAbleFields.map((field) => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }

  if (Object.keys(filterData).length > 0) {
    andConditions.push({
      AND: Object.keys(filterData).map((key) => {
        let value = (filterData as any)[key];

        if (value === 'true') {
          value = true;
        } else if (value === 'false') {
          value = false;
        }
        return {
          [key]: {
            equals: value,
          },
        };
      }),
    });
  }

  andConditions.push({
    reviewStatus: ReviewStatus.PUBLISHED,
    isDeleted: false,
  });

  const whereCondition: Prisma.ReviewWhereInput =
    andConditions?.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.review.findMany({
    where: whereCondition,
    include: {
      category: true,
      account: {
        include: {
          user: true,
          admin: true,
        },
      },
    },
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? {
            [options.sortBy]: options.sortOrder,
          }
        : { createdAt: 'desc' },
  });

  const formattedResult = result.map((review) => {
    const account = review.account;

    const author =
      account.role === UserRole.USER ? account.user : account.admin;

    return {
      ...review,
      description: review?.isPremium
        ? review?.description?.slice(
            0,
            review.description.lastIndexOf(' ', 100),
          )
        : review?.description,
      authorInfo: {
        email: account.email,
        role: account.role,
        status: account.status,
        name: {
          firstName: (author?.name as any)?.firstName,
          middleName: (author?.name as any)?.middleName,
          lastName: (author?.name as any)?.lastName,
        },
        profile: author,
      },
      account: undefined,
    };
  });

  const total = await prisma.review.count({
    where: whereCondition,
  });

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: formattedResult,
  };
};

const getMyAllReviewFromDB = async (
  query: IReviewFilterRequest,
  options: IPaginationOptions,
  userInfo: JwtPayload,
) => {
  const { searchTerm, ...filterData } = query;

  const { page, limit, skip } = PaginationHelper.calculatePagination(options);

  const andConditions: Prisma.ReviewWhereInput[] = [];

  if (searchTerm) {
    andConditions.push({
      OR: reviewSearchAbleFields.map((field) => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }

  if (Object.keys(filterData).length > 0) {
    andConditions.push({
      AND: Object.keys(filterData).map((key) => ({
        [key]: {
          equals: (filterData as any)[key],
        },
      })),
    });
  }

  andConditions.push({
    email: userInfo?.email,
  });

  andConditions.push({
    isDeleted: false,
  });

  const whereCondition: Prisma.ReviewWhereInput =
    andConditions?.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.review.findMany({
    where: whereCondition,
    include: {
      category: true,
      account: {
        include: {
          user: true,
          admin: true,
        },
      },
      comments: true,
    },
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? {
            [options.sortBy]: options.sortOrder,
          }
        : { createdAt: 'desc' },
  });

  const formattedResult = result.map((review) => {
    const account = review.account;

    const author =
      account.role === UserRole.USER ? account.user : account.admin;

    return {
      ...review,
      authorInfo: {
        email: account.email,
        role: account.role,
        status: account.status,
        name: {
          firstName: (author?.name as any)?.firstName,
          middleName: (author?.name as any)?.middleName,
          lastName: (author?.name as any)?.lastName,
        },
        profile: author,
      },
      account: undefined,
    };
  });

  const total = await prisma.review.count({
    where: whereCondition,
  });

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: formattedResult,
  };
};

const getSingleReviewByIdFromDB = async (
  id: string,
  userInfo: JwtPayload,
): Promise<Review | null> => {
  const reviewData = await prisma.review.findUniqueOrThrow({
    where: {
      id,
      reviewStatus: ReviewStatus.PUBLISHED,
      isDeleted: false,
    },
    include: {
      category: true,
      account: {
        include: {
          user: true,
          admin: true,
        },
      },
      comments: true,
    },
  });

  let canSeeFull = false;

  if (!reviewData?.isPremium) {
    canSeeFull = true;
  } else if (userInfo?.role === UserRole.ADMIN) {
    canSeeFull = true;
  } else if (userInfo?.role === UserRole.USER) {
    const userData = await prisma.user.findUniqueOrThrow({
      where: {
        email: userInfo?.email,
        isDeleted: false,
      },
    });

    if (userData) {
      const paymentData = await prisma.payment.findUnique({
        where: {
          reviewId_userId: {
            reviewId: reviewData?.id,
            userId: userData?.id,
          },
          paymentStatus: PaymentStatus.PAID,
        },
      });

      if (paymentData?.paymentStatus === PaymentStatus.PAID) {
        canSeeFull = true;
      }
    }
  }

  const author =
    reviewData?.account?.role === UserRole.USER
      ? reviewData?.account?.user
      : reviewData?.account?.admin;

  const formattedResult = {
    ...reviewData,
    description: canSeeFull
      ? reviewData?.description
      : reviewData?.description?.slice(
          0,
          reviewData.description.lastIndexOf(' ', 100),
        ),
    comments: canSeeFull ? reviewData?.comments : [],
    isLocked: !canSeeFull,
    authorInfo: {
      email: reviewData?.account.email,
      role: reviewData?.account.role,
      status: reviewData?.account.status,
      name: {
        firstName: (author?.name as any)?.firstName,
        middleName: (author?.name as any)?.middleName,
        lastName: (author?.name as any)?.lastName,
      },
      profile: author,
    },
    account: undefined,
  };

  return formattedResult;
};

const softDeleteReviewFromDB = async (
  id: string,
  userInfo: JwtPayload,
): Promise<Review | null> => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      status: UserStatus.ACTIVE,
    },
  });

  const reviewData = await prisma.review.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (userInfo.role === UserRole.ADMIN) {
    await prisma.admin.findUniqueOrThrow({
      where: {
        email: accountData?.email,
        isDeleted: false,
      },
    });
  }

  if (userInfo.role === UserRole.USER) {
    await prisma.user.findUniqueOrThrow({
      where: {
        email: accountData?.email,
        isDeleted: false,
      },
    });
  }

  if (accountData?.email !== reviewData?.email) {
    throw new APIError(
      StatusCodes.UNAUTHORIZED,
      'Sorry! You are not authorized!!!',
    );
  }

  const result = await prisma.review.update({
    where: {
      id: reviewData?.id,
      isDeleted: false,
    },
    data: {
      isDeleted: true,
    },
  });

  return result;
};

const updateReviewInToDB = async (
  id: string,
  userInfo: JwtPayload,
  files: TFile[],
  payload: Partial<Review>,
) => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      status: UserStatus.ACTIVE,
    },
  });

  const isReviewExist = await prisma.review.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (files?.length && isReviewExist?.images?.length === 3) {
    throw new APIError(
      StatusCodes.UNAUTHORIZED,
      'Sorry! Image section is full!!!',
    );
  }

  if (userInfo.role === UserRole.ADMIN) {
    await prisma.admin.findUniqueOrThrow({
      where: {
        email: accountData?.email,
        isDeleted: false,
      },
    });
  }

  if (userInfo.role === UserRole.USER) {
    await prisma.user.findUniqueOrThrow({
      where: {
        email: accountData?.email,
        isDeleted: false,
      },
    });
  }

  if (accountData?.email !== isReviewExist.email) {
    throw new APIError(
      StatusCodes.UNAUTHORIZED,
      'Sorry! You are not authorized!!!',
    );
  }

  if (payload?.isPremium && accountData?.role !== UserRole.ADMIN) {
    throw new APIError(
      StatusCodes.UNAUTHORIZED,
      'Sorry! You are not authorized!!!',
    );
  }

  if (payload?.price && !isReviewExist?.isPremium) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Price can only be set for premium reviews!!!',
    );
  }

  if (payload?.isPremium && payload?.price && payload?.price === 0) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Premium reviews must have price!!!',
    );
  }

  if (files.length > 0) {
    const uploadedImages: string[] = [...isReviewExist?.images];

    for (const file of files) {
      const path = file?.path;
      const imageName = `${isReviewExist?.title}-${Math.floor(10 + Math.random() * 90)}`;

      const { secure_url } = await sendImageToCloudinary(imageName, path);

      uploadedImages.push(secure_url as string);
    }

    payload.images = uploadedImages;
  }

  if (payload?.categoryId) {
    await prisma.category.findUniqueOrThrow({
      where: {
        id: payload?.categoryId,
        isDeleted: false,
      },
    });
  }

  const result = await prisma.review.update({
    where: {
      id: isReviewExist?.id,
    },
    data: { ...payload },
  });

  return result;
};

const changeReviewStatusInToDB = async (
  id: string,
  payload: {
    reviewStatus: 'PUBLISHED' | 'UNPUBLISHED';
    moderationReason?: string;
  },
) => {
  const isReviewExist = await prisma.review.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (
    payload?.reviewStatus === 'UNPUBLISHED' &&
    !payload?.moderationReason?.length
  ) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Sorry! Moderation Reason is required!!!',
    );
  }

  const result = await prisma.review.update({
    where: {
      id: isReviewExist?.id,
    },
    data: {
      reviewStatus: payload?.reviewStatus,
      moderationReason: payload?.moderationReason as string,
    },
  });

  return result;
};

export const ReviewService = {
  createReviewInToDB,
  getAllReviewForAdminFromDB,
  getAllReviewFromDB,
  getSingleReviewByIdFromDB,
  softDeleteReviewFromDB,
  updateReviewInToDB,
  changeReviewStatusInToDB,
  getMyAllReviewFromDB,
};
