-- CreateTable
CREATE TABLE "PendingLargeUpload" (
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "multipartId" TEXT NOT NULL,
    "size" DOUBLE PRECISION NOT NULL,
    "lastActivityAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PendingLargeUpload_pkey" PRIMARY KEY ("name")
);
