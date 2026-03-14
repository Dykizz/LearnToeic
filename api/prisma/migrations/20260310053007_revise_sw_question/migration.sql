/*
  Warnings:

  - You are about to drop the column `sample_answer` on the `SwQuestion` table. All the data in the column will be lost.
  - You are about to drop the column `skill` on the `SwQuestion` table. All the data in the column will be lost.
  - Added the required column `global_number` to the `SwQuestion` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "SwQuestion" DROP COLUMN "sample_answer",
DROP COLUMN "skill",
ADD COLUMN     "audio_url" TEXT,
ADD COLUMN     "global_number" INTEGER NOT NULL,
ADD COLUMN     "keyword1" TEXT,
ADD COLUMN     "keyword2" TEXT,
ADD COLUMN     "prep_time" INTEGER,
ADD COLUMN     "response_time" INTEGER,
ADD COLUMN     "sample_answer_image" TEXT,
ADD COLUMN     "sample_answer_text" TEXT;
