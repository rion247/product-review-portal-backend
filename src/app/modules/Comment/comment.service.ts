import { PaymentStatus, ReviewStatus, UserRole } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import type { JwtPayload } from 'jsonwebtoken';
import prisma from '../../../shared/prisma';
import APIError from '../../errors/APIError';

const createCommentInToDB = async (
  reviewId: string,
  userInfo: JwtPayload,
  payload: { content: string },
) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      isDeleted: false,
    },
  });

  const reviewData = await prisma.review.findUniqueOrThrow({
    where: {
      id: reviewId,
      isDeleted: false,
      reviewStatus: ReviewStatus.PUBLISHED,
    },
  });

  if (reviewData?.email === userData?.email) {
    throw new APIError(
      StatusCodes.FORBIDDEN,
      'Sorry! You are not authorized!!!',
    );
  }

  const userId = userData?.id;

  if (reviewData?.isPremium) {
    const paymentData = await prisma.payment.findUnique({
      where: {
        reviewId_userId: {
          reviewId: reviewData?.id,
          userId,
        },
        paymentStatus: PaymentStatus.PAID,
      },
    });

    if (!paymentData) {
      throw new APIError(
        StatusCodes.FORBIDDEN,
        'Sorry! You are not authorized!!!',
      );
    }
  }

  const modifiedDataForBackEnd = {
    reviewId: reviewData?.id,
    userId,
    content: payload?.content,
    isDeleted: false,
  };

  const result = await prisma.comment.create({
    data: { ...modifiedDataForBackEnd },
  });

  return result;
};

const getAllCommentByReviewIdFromDB = async (
  reviewId: string,
  userInfo: JwtPayload,
) => {
  const reviewData = await prisma.review.findUniqueOrThrow({
    where: {
      id: reviewId,
      isDeleted: false,
      reviewStatus: ReviewStatus.PUBLISHED,
    },
  });

  if (reviewData?.isPremium && userInfo?.role === UserRole.USER) {
    const userData = await prisma.user.findUniqueOrThrow({
      where: {
        email: userInfo?.email,
        isDeleted: false,
      },
    });

    const paymentData = await prisma.payment.findUnique({
      where: {
        reviewId_userId: {
          reviewId: reviewData?.id,
          userId: userData?.id,
        },
        paymentStatus: PaymentStatus.PAID,
      },
    });

    if (!paymentData) {
      throw new APIError(
        StatusCodes.FORBIDDEN,
        'Sorry! You are not authorized!!!',
      );
    }
  }

  const result = await prisma.comment.findMany({
    where: { reviewId: reviewData?.id, isDeleted: false },
    include: {
      reply: {
        include: {
          user: true,
        },
      },
      user: true,
    },
  });

  return result;
};

const getMyAllCommentFromDB = async (userInfo: JwtPayload) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      isDeleted: false,
    },
  });

  const result = await prisma.comment.findMany({
    where: { userId: userData?.id, isDeleted: false },
  });

  return result;
};

const updateCommentInToDB = async (
  id: string,
  userInfo: JwtPayload,
  payload: { content: string },
) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      isDeleted: false,
    },
  });

  const commentData = await prisma.comment.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (commentData?.userId !== userData?.id) {
    throw new APIError(
      StatusCodes.FORBIDDEN,
      'Sorry! You are not authorized!!!',
    );
  }

  const result = await prisma.comment.update({
    where: {
      id: commentData?.id,
    },
    data: { content: payload?.content },
  });

  return result;
};

const deleteCommentFromDB = async (id: string, userInfo: JwtPayload) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: userInfo?.email,
      isDeleted: false,
    },
  });

  const commentData = await prisma.comment.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (commentData?.userId !== userData?.id) {
    throw new APIError(
      StatusCodes.FORBIDDEN,
      'Sorry! You are not authorized!!!',
    );
  }

  const result = await prisma.comment.update({
    where: {
      id: commentData?.id,
    },
    data: { isDeleted: true },
  });

  return result;
};

export const CommentService = {
  createCommentInToDB,
  getAllCommentByReviewIdFromDB,
  getMyAllCommentFromDB,
  updateCommentInToDB,
  deleteCommentFromDB,
};
