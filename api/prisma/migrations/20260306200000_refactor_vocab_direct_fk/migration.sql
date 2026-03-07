-- Step 1: Add set_id column to Vocabulary (nullable first for safe migration)
ALTER TABLE "Vocabulary" ADD COLUMN "set_id" INTEGER;

-- Step 2: Populate set_id from existing SetVocabulary data
UPDATE "Vocabulary" v
SET "set_id" = sv."set_id"
FROM "SetVocabulary" sv
WHERE sv."vocabulary_id" = v."id";

-- Step 3: Make set_id NOT NULL
ALTER TABLE "Vocabulary" ALTER COLUMN "set_id" SET NOT NULL;

-- Step 4: Drop SetVocabulary table (FK constraints dropped automatically)
DROP TABLE "SetVocabulary";

-- Step 5: Add direct FK from Vocabulary to VocabularySet with CASCADE
ALTER TABLE "Vocabulary" ADD CONSTRAINT "Vocabulary_set_id_fkey"
  FOREIGN KEY ("set_id") REFERENCES "VocabularySet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Step 6: Update UserVocabularyProgress → Vocabulary FK to CASCADE
ALTER TABLE "UserVocabularyProgress" DROP CONSTRAINT "UserVocabularyProgress_vocabulary_id_fkey";
ALTER TABLE "UserVocabularyProgress" ADD CONSTRAINT "UserVocabularyProgress_vocabulary_id_fkey"
  FOREIGN KEY ("vocabulary_id") REFERENCES "Vocabulary"("id") ON DELETE CASCADE ON UPDATE CASCADE;
