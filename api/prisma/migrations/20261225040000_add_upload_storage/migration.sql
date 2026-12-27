-- CreateEnum
CREATE TYPE "UploadStorage" AS ENUM ('DEFAULT', 'LARGE');

-- AlterTable
ALTER TABLE "Upload" ADD COLUMN "storage" "UploadStorage" NOT NULL DEFAULT 'DEFAULT';
