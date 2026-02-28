/*
  Warnings:

  - Made the column `part_of_speech` on table `Vocabulary` required. This step will fail if there are existing NULL values in that column.
  - Made the column `pronunciation` on table `Vocabulary` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Vocabulary" ALTER COLUMN "part_of_speech" SET NOT NULL,
ALTER COLUMN "pronunciation" SET NOT NULL;
