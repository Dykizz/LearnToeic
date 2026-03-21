-- CreateEnum
CREATE TYPE "VocabularySetSource" AS ENUM ('SYSTEM', 'USER');

-- CreateEnum
CREATE TYPE "VocabularySetVisibility" AS ENUM ('PRIVATE', 'PUBLIC');

-- AlterTable
ALTER TABLE "VocabularySet" ADD COLUMN     "published_at" TIMESTAMP(3),
ADD COLUMN     "source" "VocabularySetSource" NOT NULL DEFAULT 'USER',
ADD COLUMN     "visibility" "VocabularySetVisibility" NOT NULL DEFAULT 'PRIVATE';
