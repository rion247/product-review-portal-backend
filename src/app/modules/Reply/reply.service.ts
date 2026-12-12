import { PaymentStatus, ReviewStatus, UserRole } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import type { JwtPayload } from 'jsonwebtoken';
import prisma from '../../../shared/prisma';
import APIError from '../../errors/APIError';

const createReplyInToDB = async (
  commentId: string,
  userInfo: JwtPayload,
  payload: { replyContent: string },
) => {
  let userData;

  if (userInfo?.role === UserRole.ADMIN) {
    userData = await prisma.admin.findUniqueOrThrow({
      where: {
        email: userInfo?.email,
        isDeleted: false,
      },
    });
  } else {
    userData = await prisma.user.findUniqueOrThrow({
      where: {
        email: userInfo?.email,
        isDeleted: false,
      },
    });
  }

  const commentData = await prisma.comment.findUniqueOrThrow({
    where: {
      id: commentId,
      isDeleted: false,
    },
    include: {
      review: {
        select: {
          id: true,
          isDeleted: true,
          isPremium: true,
          reviewStatus: true,
        },
      },
    },
  });

  const reviewData = commentData?.review;

  if (reviewData?.isDeleted) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Sorry! Review is already deleted!!!',
    );
  }

  if (reviewData?.reviewStatus !== ReviewStatus.PUBLISHED) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Sorry! Review is not published!!!',
    );
  }

  if (reviewData?.isPremium && userInfo?.role === UserRole.USER) {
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

  const modifiedDataForBackEnd = {
    commentId: commentData?.id,
    email: userData?.email,
    replyContent: payload?.replyContent,
    isDeleted: false,
  };

  const result = await prisma.reply.create({
    data: { ...modifiedDataForBackEnd },
  });

  return result;
};

const updateReplyInToDB = async (
  id: string,
  userInfo: JwtPayload,
  payload: { replyContent: string },
) => {
  const replyData = await prisma.reply.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      comment: {
        include: {
          review: {
            select: {
              id: true,
              isDeleted: true,
              isPremium: true,
              reviewStatus: true,
            },
          },
        },
      },
    },
  });

  let userData;

  if (userInfo?.role === UserRole.ADMIN) {
    userData = await prisma.admin.findUniqueOrThrow({
      where: {
        email: userInfo?.email,
        isDeleted: false,
      },
    });
  } else {
    userData = await prisma.user.findUniqueOrThrow({
      where: {
        email: userInfo?.email,
        isDeleted: false,
      },
    });
  }

  const reviewData = replyData?.comment?.review;

  if (reviewData?.isDeleted) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Sorry! Review is already deleted!!!',
    );
  }

  if (reviewData?.reviewStatus !== ReviewStatus.PUBLISHED) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Sorry! Review is not published!!!',
    );
  }

  if (replyData?.email !== userData?.email) {
    throw new APIError(
      StatusCodes.FORBIDDEN,
      'Sorry! You are not authorized!!!',
    );
  }

  const result = await prisma.reply.update({
    where: {
      id: replyData?.id,
    },
    data: { ...payload },
  });

  return result;
};

const deleteReplyFromDB = async (id: string, userInfo: JwtPayload) => {
  const replyData = await prisma.reply.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      comment: {
        include: {
          review: {
            select: {
              id: true,
              isDeleted: true,
              isPremium: true,
              reviewStatus: true,
            },
          },
        },
      },
    },
  });

  let userData;

  if (userInfo?.role === UserRole.ADMIN) {
    userData = await prisma.admin.findUniqueOrThrow({
      where: {
        email: userInfo?.email,
        isDeleted: false,
      },
    });
  } else {
    userData = await prisma.user.findUniqueOrThrow({
      where: {
        email: userInfo?.email,
        isDeleted: false,
      },
    });
  }

  const reviewData = replyData?.comment?.review;

  if (reviewData?.isDeleted) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Sorry! Review is already deleted!!!',
    );
  }

  if (reviewData?.reviewStatus !== ReviewStatus.PUBLISHED) {
    throw new APIError(
      StatusCodes.BAD_REQUEST,
      'Sorry! Review is not published!!!',
    );
  }

  if (replyData?.email !== userData?.email) {
    throw new APIError(
      StatusCodes.FORBIDDEN,
      'Sorry! You are not authorized!!!',
    );
  }

  const result = await prisma.reply.update({
    where: {
      id: replyData?.id,
    },
    data: { isDeleted: true },
  });

  return result;
};

export const ReplyService = {
  createReplyInToDB,
  updateReplyInToDB,
  deleteReplyFromDB,
};
