/*
  Warnings:

  - You are about to drop the column `is_public` on the `VocabularySet` table. All the data in the column will be lost.
  - You are about to drop the `UserSavedSet` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "UserSavedSet" DROP CONSTRAINT "UserSavedSet_set_id_fkey";

-- DropForeignKey
ALTER TABLE "UserSavedSet" DROP CONSTRAINT "UserSavedSet_user_id_fkey";

-- AlterTable
ALTER TABLE "VocabularySet" DROP COLUMN "is_public";

-- DropTable
DROP TABLE "UserSavedSet";
