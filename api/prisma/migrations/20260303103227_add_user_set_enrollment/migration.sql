-- CreateTable
CREATE TABLE "UserSetEnrollment" (
    "user_id" INTEGER NOT NULL,
    "set_id" INTEGER NOT NULL,
    "enrolled_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserSetEnrollment_pkey" PRIMARY KEY ("user_id","set_id")
);

-- CreateIndex
CREATE INDEX "idx_enrollment_user" ON "UserSetEnrollment"("user_id");

-- AddForeignKey
ALTER TABLE "UserSetEnrollment" ADD CONSTRAINT "UserSetEnrollment_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserSetEnrollment" ADD CONSTRAINT "UserSetEnrollment_set_id_fkey" FOREIGN KEY ("set_id") REFERENCES "VocabularySet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
