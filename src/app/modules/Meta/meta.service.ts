import { PaymentStatus, UserRole } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import type { JwtPayload } from 'jsonwebtoken';
import prisma from '../../../shared/prisma';
import APIError from '../../errors/APIError';

const getBarChartDataFromDB = async () => {
  const reviewCountByMonth: { month: Date; count: number }[] =
    await prisma.$queryRaw`
      SELECT
        DATE_TRUNC('month', "createdAt") AS month,
        CAST(COUNT(*) AS INTEGER) AS count
      FROM reviews
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY month ASC
    `;

  return reviewCountByMonth;
};

const getPieChartDataFromDB = async () => {
  const reviewStatusDistribution = await prisma.review.groupBy({
    by: ['reviewStatus'],
    _count: true,
  });

  const formattedReviewStatusDistribution = reviewStatusDistribution.map(
    (item) => ({
      reviewStatus: item.reviewStatus,
      count: Number(item._count),
    }),
  );

  return formattedReviewStatusDistribution;
};

const getAllUserMetaDataFromDB = async (userInfo: JwtPayload) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      isDeleted: false,
    },
  });

  const paymentCount = await prisma.payment.count({
    where: {
      userId: userData?.id,
      paymentStatus: PaymentStatus.PAID,
    },
  });

  const reviewCountStatusDistribution = await prisma.review.groupBy({
    where: { email: userData?.email, isDeleted: false },
    by: ['reviewStatus'],
    _count: {
      id: true,
    },
  });

  const formattedReviewCountStatusDistribution =
    reviewCountStatusDistribution.map((item) => ({
      reviewStatus: item?.reviewStatus,
      count: item?._count?.id,
    }));

  return {
    formattedReviewCountStatusDistribution,
    paymentCount,
  };
};

const getAllAdminMetaDataFromDB = async (userInfo: JwtPayload) => {
  const adminData = await prisma.admin.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      isDeleted: false,
    },
  });

  const adminCount = await prisma.admin.count({
    where: {
      isDeleted: false,
    },
  });

  const userCount = await prisma.user.count({
    where: {
      isDeleted: false,
    },
  });

  const premiumReviewCount = await prisma.review.count({
    where: {
      isPremium: true,
      isDeleted: false,
    },
  });

  const nonPremiumReviewCount = await prisma.review.count({
    where: {
      isPremium: false,
      isDeleted: false,
    },
  });

  const totalRevenue = await prisma.payment.aggregate({
    where: {
      review: {
        isPremium: true,
        email: adminData?.email,
      },
      paymentStatus: PaymentStatus.PAID,
    },
    _sum: {
      amount: true,
    },
  });

  const formattedTotalRevenue = totalRevenue._sum.amount ?? 0;

  const reviewCountStatusDistribution = await prisma.review.groupBy({
    where: { email: adminData?.email, isDeleted: false },
    by: ['reviewStatus'],
    _count: {
      id: true,
    },
  });

  const formattedReviewCountStatusDistribution =
    reviewCountStatusDistribution.map((item) => ({
      reviewStatus: item?.reviewStatus,
      count: item?._count?.id,
    }));

  const barChartData = await getBarChartDataFromDB();
  const pieChartData = await getPieChartDataFromDB();

  return {
    adminCount,
    userCount,
    premiumReviewCount,
    nonPremiumReviewCount,
    formattedTotalRevenue,
    barChartData,
    pieChartData,
    formattedReviewCountStatusDistribution,
  };
};

const getAllSuperAdminMetaDataFromDB = async () => {
  const adminCount = await prisma.admin.count({
    where: {
      isDeleted: false,
    },
  });

  const userCount = await prisma.user.count({
    where: {
      isDeleted: false,
    },
  });

  const premiumReviewCount = await prisma.review.count({
    where: {
      isPremium: true,
      isDeleted: false,
    },
  });

  const nonPremiumReviewCount = await prisma.review.count({
    where: {
      isPremium: false,
      isDeleted: false,
    },
  });

  const totalRevenue = await prisma.payment.aggregate({
    where: {
      review: {
        isPremium: true,
      },
      paymentStatus: PaymentStatus.PAID,
    },
    _sum: {
      amount: true,
    },
  });

  const formattedTotalRevenue = totalRevenue._sum.amount ?? 0;

  const barChartData = await getBarChartDataFromDB();
  const pieChartData = await getPieChartDataFromDB();

  return {
    adminCount,
    userCount,
    premiumReviewCount,
    nonPremiumReviewCount,
    formattedTotalRevenue,
    barChartData,
    pieChartData,
  };
};

const getAllMetaDataFromDB = async (userInfo: JwtPayload) => {
  let meta;
  switch (userInfo?.role) {
    case UserRole.SUPER_ADMIN:
      meta = getAllSuperAdminMetaDataFromDB();
      break;
    case UserRole.ADMIN:
      meta = getAllAdminMetaDataFromDB(userInfo);
      break;
    case UserRole.USER:
      meta = getAllUserMetaDataFromDB(userInfo);
      break;

    default:
      throw new APIError(StatusCodes.BAD_REQUEST, 'Access Denied');
  }

  return meta;
};

export const MetaService = { getAllMetaDataFromDB };
