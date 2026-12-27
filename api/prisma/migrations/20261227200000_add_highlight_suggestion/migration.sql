-- CreateTable
CREATE TABLE "HighlightSuggestion" (
    "uploadName" TEXT NOT NULL,
    "userId" TEXT,
    "credit" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HighlightSuggestion_pkey" PRIMARY KEY ("uploadName")
);

-- CreateIndex
CREATE INDEX "HighlightSuggestion_userId_idx" ON "HighlightSuggestion"("userId");

-- AddForeignKey
ALTER TABLE "HighlightSuggestion" ADD CONSTRAINT "HighlightSuggestion_uploadName_fkey" FOREIGN KEY ("uploadName") REFERENCES "Upload"("name") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HighlightSuggestion" ADD CONSTRAINT "HighlightSuggestion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
