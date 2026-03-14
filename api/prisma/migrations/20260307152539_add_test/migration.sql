-- CreateEnum
CREATE TYPE "TestType" AS ENUM ('FULL_TEST', 'PRACTICE');

-- CreateEnum
CREATE TYPE "TestSkill" AS ENUM ('LR', 'SW', 'MIXED');

-- CreateEnum
CREATE TYPE "PartSkill" AS ENUM ('LISTENING', 'READING', 'SPEAKING', 'WRITING');

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('AUDIO', 'IMAGE', 'PASSAGE');

-- CreateEnum
CREATE TYPE "ResponseType" AS ENUM ('AUDIO', 'TEXT');

-- CreateTable
CREATE TABLE "tests" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "source" TEXT,
    "slug" TEXT NOT NULL,
    "type" "TestType" NOT NULL,
    "skill" "TestSkill" NOT NULL,
    "description" TEXT,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_parts" (
    "id" SERIAL NOT NULL,
    "test_id" INTEGER NOT NULL,
    "part_number" INTEGER NOT NULL,
    "skill" "PartSkill" NOT NULL,
    "title" TEXT,
    "instructions" TEXT,
    "ordering" INTEGER NOT NULL,

    CONSTRAINT "test_parts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_groups" (
    "id" SERIAL NOT NULL,
    "part_id" INTEGER NOT NULL,
    "ordering" INTEGER NOT NULL,
    "context_note" TEXT,

    CONSTRAINT "question_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "group_media" (
    "id" SERIAL NOT NULL,
    "group_id" INTEGER NOT NULL,
    "media_type" "MediaType" NOT NULL,
    "url" TEXT,
    "content" TEXT,
    "title" TEXT,
    "ordering" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "group_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questions" (
    "id" SERIAL NOT NULL,
    "group_id" INTEGER NOT NULL,
    "ordering" INTEGER NOT NULL,
    "question_text" TEXT,
    "option_a" TEXT,
    "option_b" TEXT,
    "option_c" TEXT,
    "option_d" TEXT,
    "correct_answer" TEXT,
    "explanation" TEXT,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sw_questions" (
    "id" SERIAL NOT NULL,
    "group_id" INTEGER NOT NULL,
    "ordering" INTEGER NOT NULL,
    "skill" "PartSkill" NOT NULL,
    "question_text" TEXT,
    "response_type" "ResponseType" NOT NULL,
    "sample_answer" TEXT,

    CONSTRAINT "sw_questions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tests_slug_key" ON "tests"("slug");

-- CreateIndex
CREATE INDEX "test_parts_test_id_idx" ON "test_parts"("test_id");

-- CreateIndex
CREATE INDEX "question_groups_part_id_idx" ON "question_groups"("part_id");

-- CreateIndex
CREATE INDEX "group_media_group_id_idx" ON "group_media"("group_id");

-- CreateIndex
CREATE INDEX "questions_group_id_idx" ON "questions"("group_id");

-- CreateIndex
CREATE INDEX "sw_questions_group_id_idx" ON "sw_questions"("group_id");

-- AddForeignKey
ALTER TABLE "test_parts" ADD CONSTRAINT "test_parts_test_id_fkey" FOREIGN KEY ("test_id") REFERENCES "tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_groups" ADD CONSTRAINT "question_groups_part_id_fkey" FOREIGN KEY ("part_id") REFERENCES "test_parts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_media" ADD CONSTRAINT "group_media_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "question_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "question_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sw_questions" ADD CONSTRAINT "sw_questions_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "question_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
