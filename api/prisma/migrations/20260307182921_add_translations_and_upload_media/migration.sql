/*
  Warnings:

  - You are about to drop the `group_media` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `question_groups` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `questions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sw_questions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `test_parts` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `tests` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "group_media" DROP CONSTRAINT "group_media_group_id_fkey";

-- DropForeignKey
ALTER TABLE "question_groups" DROP CONSTRAINT "question_groups_part_id_fkey";

-- DropForeignKey
ALTER TABLE "questions" DROP CONSTRAINT "questions_group_id_fkey";

-- DropForeignKey
ALTER TABLE "sw_questions" DROP CONSTRAINT "sw_questions_group_id_fkey";

-- DropForeignKey
ALTER TABLE "test_parts" DROP CONSTRAINT "test_parts_test_id_fkey";

-- DropTable
DROP TABLE "group_media";

-- DropTable
DROP TABLE "question_groups";

-- DropTable
DROP TABLE "questions";

-- DropTable
DROP TABLE "sw_questions";

-- DropTable
DROP TABLE "test_parts";

-- DropTable
DROP TABLE "tests";

-- CreateTable
CREATE TABLE "UploadedMedia" (
    "id" SERIAL NOT NULL,
    "uploader_id" INTEGER,
    "media_type" "MediaType" NOT NULL,
    "url" TEXT NOT NULL,
    "public_id" TEXT NOT NULL,
    "original_name" TEXT,
    "mime_type" TEXT,
    "size_bytes" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadedMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Test" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "source" TEXT,
    "slug" TEXT NOT NULL,
    "type" "TestType" NOT NULL,
    "skill" "TestSkill" NOT NULL,
    "description" TEXT,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Test_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TestPart" (
    "id" SERIAL NOT NULL,
    "test_id" INTEGER NOT NULL,
    "part_number" INTEGER NOT NULL,
    "skill" "PartSkill" NOT NULL,
    "title" TEXT,
    "instructions" TEXT,
    "ordering" INTEGER NOT NULL,

    CONSTRAINT "TestPart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionGroup" (
    "id" SERIAL NOT NULL,
    "part_id" INTEGER NOT NULL,
    "ordering" INTEGER NOT NULL,
    "context_note" TEXT,

    CONSTRAINT "QuestionGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GroupMedia" (
    "id" SERIAL NOT NULL,
    "group_id" INTEGER NOT NULL,
    "media_type" "MediaType" NOT NULL,
    "url" TEXT,
    "content" TEXT,
    "title" TEXT,
    "ordering" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GroupMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" SERIAL NOT NULL,
    "group_id" INTEGER NOT NULL,
    "ordering" INTEGER NOT NULL,
    "question_text" TEXT,
    "option_a" TEXT,
    "option_b" TEXT,
    "option_c" TEXT,
    "option_d" TEXT,
    "correct_answer" TEXT,
    "question_translation" TEXT,
    "explanation" TEXT,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SwQuestion" (
    "id" SERIAL NOT NULL,
    "group_id" INTEGER NOT NULL,
    "ordering" INTEGER NOT NULL,
    "skill" "PartSkill" NOT NULL,
    "question_text" TEXT,
    "response_type" "ResponseType" NOT NULL,
    "sample_answer" TEXT,

    CONSTRAINT "SwQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UploadedMedia_uploader_id_idx" ON "UploadedMedia"("uploader_id");

-- CreateIndex
CREATE UNIQUE INDEX "Test_slug_key" ON "Test"("slug");

-- CreateIndex
CREATE INDEX "TestPart_test_id_idx" ON "TestPart"("test_id");

-- CreateIndex
CREATE INDEX "QuestionGroup_part_id_idx" ON "QuestionGroup"("part_id");

-- CreateIndex
CREATE INDEX "GroupMedia_group_id_idx" ON "GroupMedia"("group_id");

-- CreateIndex
CREATE INDEX "Question_group_id_idx" ON "Question"("group_id");

-- CreateIndex
CREATE INDEX "SwQuestion_group_id_idx" ON "SwQuestion"("group_id");

-- AddForeignKey
ALTER TABLE "UploadedMedia" ADD CONSTRAINT "UploadedMedia_uploader_id_fkey" FOREIGN KEY ("uploader_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestPart" ADD CONSTRAINT "TestPart_test_id_fkey" FOREIGN KEY ("test_id") REFERENCES "Test"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionGroup" ADD CONSTRAINT "QuestionGroup_part_id_fkey" FOREIGN KEY ("part_id") REFERENCES "TestPart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupMedia" ADD CONSTRAINT "GroupMedia_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "QuestionGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "QuestionGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SwQuestion" ADD CONSTRAINT "SwQuestion_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "QuestionGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
