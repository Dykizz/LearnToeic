/*
  Warnings:

  - You are about to drop the `UserSetEnrollment` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "UserSetEnrollment" DROP CONSTRAINT "UserSetEnrollment_set_id_fkey";

-- DropForeignKey
ALTER TABLE "UserSetEnrollment" DROP CONSTRAINT "UserSetEnrollment_user_id_fkey";

-- DropTable
DROP TABLE "UserSetEnrollment";
