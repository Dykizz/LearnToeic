-- Ensure existing rows using MIXED can be converted safely
UPDATE "Test"
SET "skill" = 'LR'
WHERE "skill" = 'MIXED';

-- Recreate TestSkill enum without MIXED
ALTER TYPE "TestSkill" RENAME TO "TestSkill_old";

CREATE TYPE "TestSkill" AS ENUM ('LR', 'SW');

ALTER TABLE "Test"
ALTER COLUMN "skill" TYPE "TestSkill"
USING ("skill"::text::"TestSkill");

DROP TYPE "TestSkill_old";

-- Remove deprecated test type column and enum
ALTER TABLE "Test"
DROP COLUMN IF EXISTS "type";

DROP TYPE IF EXISTS "TestType";