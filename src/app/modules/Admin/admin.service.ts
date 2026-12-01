import { UserRole, UserStatus, type Admin, type Prisma } from '@prisma/client';
import type { JwtPayload } from 'jsonwebtoken';
import { PaginationHelper } from '../../../helpers/paginationHelper';
import prisma from '../../../shared/prisma';
import { sendImageToCloudinary } from '../../../utils/sendImageToCloudinary';
import type { TFile } from '../../interfaces/file';
import type { IPaginationOptions } from '../../interfaces/pagination';
import type { TAccountUpdatePayload } from '../Account/account.interface';
import { adminSearchAbleFields } from './admin.constant';
import type { IAdminFilterRequest } from './admin.interface';

const getAllAdminFromDB = async (
  query: IAdminFilterRequest,
  options: IPaginationOptions,
) => {
  const { searchTerm, ...filterData } = query;
  const { page, limit, skip } = PaginationHelper.calculatePagination(options);

  const andConditions: Prisma.AdminWhereInput[] = [];

  if (searchTerm) {
    andConditions.push({
      OR: adminSearchAbleFields.map((field) => ({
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

  const whereCondition: Prisma.AdminWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.admin.findMany({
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
        : {
            createdAt: 'desc',
          },
  });

  const total = await prisma.admin.count({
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

const getSingleAdminByIdFromDB = async (id: string): Promise<Admin | null> => {
  const result = await prisma.admin.findUniqueOrThrow({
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

const softDeleteAdminFromDB = async (id: string): Promise<Admin | null> => {
  const isAdminExist = await prisma.admin.findUniqueOrThrow({
    where: {
      id,
    },
  });

  const result = await prisma.$transaction(async (transactionClient) => {
    const adminSoftDelete = await transactionClient.admin.update({
      where: {
        id: isAdminExist?.id,
      },
      data: {
        isDeleted: true,
      },
    });

    const blockAdminAccount = await transactionClient.account.update({
      where: {
        email: isAdminExist?.email,
      },
      data: {
        status: UserStatus.BLOCKED,
      },
    });

    return adminSoftDelete;
  });

  return result;
};

const updateProfileInToDB = async (
  userInfo: JwtPayload,
  file: TFile,
  payload: TAccountUpdatePayload,
) => {
  const accountData = await prisma.account.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      status: UserStatus.ACTIVE,
      role: UserRole.ADMIN,
    },
  });

  if (file) {
    const path = file?.path;

    const imageName = `${accountData?.id}`;

    const { secure_url } = await sendImageToCloudinary(imageName, path);

    payload.profilePhoto = secure_url as string;
  }

  const adminData = await prisma.admin.findUniqueOrThrow({
    where: {
      email: accountData?.email,
      isDeleted: false,
    },
  });

  const result = await prisma.admin.update({
    where: {
      email: adminData?.email,
    },
    data: { ...payload },
  });

  return result;
};

export const AdminService = {
  getAllAdminFromDB,
  getSingleAdminByIdFromDB,
  softDeleteAdminFromDB,
  updateProfileInToDB,
};
