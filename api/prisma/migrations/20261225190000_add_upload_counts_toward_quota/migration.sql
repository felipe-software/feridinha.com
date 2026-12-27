-- AlterTable
ALTER TABLE "Upload" ADD COLUMN "countsTowardQuota" BOOLEAN NOT NULL DEFAULT false;

UPDATE "Upload" SET "countsTowardQuota" = true WHERE "storage" = 'LARGE';
