import { PartSkill, TestSkill } from "@/types/test";
import { BookOpen, Headphones, Mic2, PenLine } from "lucide-react";

const SKILL_LABELS: Record<PartSkill, string> = {
  [PartSkill.LISTENING]: "Listening",
  [PartSkill.READING]: "Reading",
  [PartSkill.SPEAKING]: "Speaking",
  [PartSkill.WRITING]: "Writing",
};

const TEST_SKILL_LABELS: Record<TestSkill, string> = {
  [TestSkill.LR]: "Listening & Reading",
  [TestSkill.SW]: "Speaking & Writing",
};

const SKILL_ICON_MAP: Record<PartSkill, React.ElementType> = {
  [PartSkill.LISTENING]: Headphones,
  [PartSkill.READING]: BookOpen,
  [PartSkill.SPEAKING]: Mic2,
  [PartSkill.WRITING]: PenLine,
};

const OPTION_LABELS = ["A", "B", "C", "D"] as const;

export { SKILL_LABELS, TEST_SKILL_LABELS, SKILL_ICON_MAP, OPTION_LABELS };
