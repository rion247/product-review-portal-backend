import { UserRole, UserStatus, type Prisma, type User } from '@prisma/client';
import type { JwtPayload } from 'jsonwebtoken';
import { PaginationHelper } from '../../../helpers/paginationHelper';
import prisma from '../../../shared/prisma';
import { sendImageToCloudinary } from '../../../utils/sendImageToCloudinary';
import type { TFile } from '../../interfaces/file';
import type { IPaginationOptions } from '../../interfaces/pagination';
import { userSearchAbleFields } from './user.constant';
import type { IUserFilterRequest, TUserUpdatePayload } from './user.interface';

const getAllUserFromDB = async (
  query: IUserFilterRequest,
  options: IPaginationOptions,
) => {
  const { searchTerm, ...filterData } = query;

  const { page, limit, skip } = PaginationHelper.calculatePagination(options);

  const andConditions: Prisma.UserWhereInput[] = [];

  if (searchTerm) {
    andConditions.push({
      OR: userSearchAbleFields.map((field) => ({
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
    isDeleted: false,
  });

  const whereCondition: Prisma.UserWhereInput =
    andConditions?.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.user.findMany({
    where: whereCondition,
    include: {
      account: {
        select: {
          id: true,
          role: true,
          status: true,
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

  const total = await prisma.user.count({
    where: whereCondition,
  });

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

const getSingleUserByIdFromDB = async (id: string): Promise<User | null> => {
  const result = await prisma.user.findUniqueOrThrow({
    where: {
      id,
    },
    include: {
      account: {
        select: {
          id: true,
          role: true,
          status: true,
        },
      },
    },
  });

  return result;
};

const softDeleteUserFromDB = async (id: string): Promise<User | null> => {
  const isUserExist = await prisma.user.findUniqueOrThrow({
    where: {
      id,
    },
  });

  const result = await prisma.$transaction(async (transactionClient) => {
    const userSoftDelete = await transactionClient.user.update({
      where: {
        id: isUserExist?.id,
      },
      data: {
        isDeleted: true,
      },
    });

    const blockUserAccount = await transactionClient.account.update({
      where: {
        email: isUserExist?.email,
      },
      data: {
        status: UserStatus.BLOCKED,
      },
    });

    return userSoftDelete;
  });

  return result;
};

const updateProfileInToDB = async (
  userInfo: JwtPayload,
  file: TFile,
  payload: TUserUpdatePayload,
) => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      status: UserStatus.ACTIVE,
      role: UserRole.USER,
    },
  });

  console.log(accountData);

  if (file) {
    const path = file?.path;

    const imageName = `${accountData?.id}`;

    const { secure_url } = await sendImageToCloudinary(imageName, path);

    payload.profilePhoto = secure_url as string;
  }

  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: accountData?.email,
      isDeleted: false,
    },
  });

  const result = await prisma.user.update({
    where: {
      email: userData?.email,
    },
    data: { ...payload },
  });

  return result;
};

export const UserService = {
  getAllUserFromDB,
  getSingleUserByIdFromDB,
  softDeleteUserFromDB,
  updateProfileInToDB,
};
