-- AlterTable
ALTER TABLE "comments" ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "replies" ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;
