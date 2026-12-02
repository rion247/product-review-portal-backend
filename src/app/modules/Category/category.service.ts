import { Prisma, type Category } from '@prisma/client';
import type { JwtPayload } from 'jsonwebtoken';
import { PaginationHelper } from '../../../helpers/paginationHelper';
import prisma from '../../../shared/prisma';
import type { IPaginationOptions } from '../../interfaces/pagination';
import { categorySearchAbleFields } from './category.constant';
import type { ICategoryFilterRequest } from './category.interface';

const createCategoryInToDB = async (
  accountInfo: JwtPayload,
  payload: Category,
) => {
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
    },
    include: {
      admin: true,
    },
  });

  return result;
};

const deleteCategoryFromDB = async (id: string): Promise<Category | null> => {
  const isCategoryExist = await prisma.category.findUniqueOrThrow({
    where: {
      id,
    },
  });

  const result = await prisma.category.delete({
    where: {
      id: isCategoryExist?.id,
    },
  });

  return result;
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
  deleteCategoryFromDB,
  updateCategoryInToDB,
};
