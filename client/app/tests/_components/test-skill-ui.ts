import { TestSkill } from "@/types/test";

export const SKILL_LABELS: Record<TestSkill, string> = {
  [TestSkill.LR]: "Listening & Reading",
  [TestSkill.SW]: "Speaking & Writing",
};

export const SKILL_COLORS: Record<TestSkill, string> = {
  [TestSkill.LR]:
    "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  [TestSkill.SW]:
    "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
};
