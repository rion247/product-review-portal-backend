import { Prisma, type Category } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import type { JwtPayload } from 'jsonwebtoken';
import { PaginationHelper } from '../../../helpers/paginationHelper';
import prisma from '../../../shared/prisma';
import APIError from '../../errors/APIError';
import type { IPaginationOptions } from '../../interfaces/pagination';
import { categorySearchAbleFields } from './category.constant';
import type { ICategoryFilterRequest } from './category.interface';

const createCategoryInToDB = async (
  accountInfo: JwtPayload,
  payload: Category,
) => {
  const isCategoryExist = await prisma.category.findFirst({
    where: { name: payload?.name, isDeleted: false },
  });

  if (isCategoryExist) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Sorry! Category already exist!!!',
    );
  }

  const adminData = await prisma.admin.findUniqueOrThrow({
    where: {
      email: accountInfo?.email,
      isDeleted: false,
    },
    select: {
      id: true,
    },
  });

  const modifiedDataForBackEnd = {
    adminId: adminData?.id,
    name: payload?.name,
    isDeleted: false,
  };

  const result = await prisma.category.create({
    data: { ...modifiedDataForBackEnd },
    include: {
      admin: true,
    },
  });

  return result;
};

const getAllCategoryFromDB = async (
  query: ICategoryFilterRequest,
  options: IPaginationOptions,
) => {
  const { searchTerm, ...filterData } = query;
  const { page, limit, skip } = PaginationHelper.calculatePagination(options);

  const andConditions: Prisma.CategoryWhereInput[] = [];

  if (searchTerm) {
    andConditions.push({
      OR: categorySearchAbleFields.map((field) => ({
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

  const whereCondition: Prisma.CategoryWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.category.findMany({
    where: whereCondition,
    include: {
      admin: true,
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

  const total = await prisma.category.count({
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

const getSingleCategoryByIdFromDB = async (
  id: string,
): Promise<Category | null> => {
  const result = await prisma.category.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      admin: true,
    },
  });

  return result;
};

const softDeleteCategoryFromDB = async (
  id: string,
): Promise<Category | null> => {
  const isCategoryExist = await prisma.category.findUniqueOrThrow({
    where: {
      id,
    },
  });

  const deleteCategory = await prisma.category.update({
    where: {
      id: isCategoryExist?.id,
    },
    data: {
      isDeleted: true,
    },
  });

  return deleteCategory;
};

const updateCategoryInToDB = async (id: string, payload: Partial<Category>) => {
  const isCategoryExist = await prisma.category.findUniqueOrThrow({
    where: {
      id,
    },
  });

  const result = await prisma.category.update({
    where: {
      id: isCategoryExist?.id,
    },
    data: { ...payload },
  });

  return result;
};

export const CategoryService = {
  createCategoryInToDB,
  getAllCategoryFromDB,
  getSingleCategoryByIdFromDB,
  softDeleteCategoryFromDB,
  updateCategoryInToDB,
};
