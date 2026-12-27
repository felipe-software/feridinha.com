-- CreateTable
CREATE TABLE "PendingFileDeletion" (
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PendingFileDeletion_pkey" PRIMARY KEY ("name")
);
