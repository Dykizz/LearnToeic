/*
  Warnings:

  - You are about to drop the column `first_reviewed_at` on the `UserVocabularyProgress` table. All the data in the column will be lost.
  - You are about to drop the column `last_reviewed_at` on the `UserVocabularyProgress` table. All the data in the column will be lost.
  - The `stage` column on the `UserVocabularyProgress` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "STAGE" AS ENUM ('NEW', 'LEARNING', 'REVIEWING', 'MASTERED');

-- AlterTable
ALTER TABLE "UserVocabularyProgress" DROP COLUMN "first_reviewed_at",
DROP COLUMN "last_reviewed_at",
DROP COLUMN "stage",
ADD COLUMN     "stage" "STAGE" NOT NULL DEFAULT 'NEW';

-- CreateIndex
CREATE INDEX "idx_user_stage" ON "UserVocabularyProgress"("user_id", "stage");
