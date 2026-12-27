-- CreateTable
CREATE TABLE "HighlightSuggestion" (
    "uploadName" TEXT NOT NULL,
    "credit" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HighlightSuggestion_pkey" PRIMARY KEY ("uploadName")
);

-- AddForeignKey
ALTER TABLE "HighlightSuggestion" ADD CONSTRAINT "HighlightSuggestion_uploadName_fkey" FOREIGN KEY ("uploadName") REFERENCES "Upload"("name") ON DELETE CASCADE ON UPDATE CASCADE;
