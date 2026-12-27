-- CreateEnum
CREATE TYPE "GgPlan" AS ENUM ('MONTHLY', 'QUARTERLY', 'YEARLY');

-- AlterTable
ALTER TABLE "User" ADD COLUMN "ggUntil" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "GgPayment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "plan" "GgPlan" NOT NULL,
    "amount" INTEGER NOT NULL,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GgPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GgPayment_userId_idx" ON "GgPayment"("userId");

-- AddForeignKey
ALTER TABLE "GgPayment" ADD CONSTRAINT "GgPayment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
