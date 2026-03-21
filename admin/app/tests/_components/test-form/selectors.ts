import type { CreateTestFormValues } from "@/schemas/test";

type TestPart = CreateTestFormValues["parts"][number];
type QuestionGroup = TestPart["groups"][number];

export function countGroupQuestions(group?: QuestionGroup): number {
  if (!group) {
    return 0;
  }

  return (group.questions?.length ?? 0) + (group.swQuestions?.length ?? 0);
}

export function countPartQuestions(part?: TestPart): number {
  return (part?.groups ?? []).reduce(
    (total, group) => total + countGroupQuestions(group),
    0,
  );
}

export function getPartQuestionStartIndex(
  parts: CreateTestFormValues["parts"],
  partIndex: number,
): number {
  return (parts ?? [])
    .slice(0, partIndex)
    .reduce((total, part) => total + countPartQuestions(part), 0);
}

export function getGroupQuestionStartIndex(
  part: TestPart | undefined,
  groupIndex: number,
  partQuestionStartIndex: number,
): number {
  const previousGroupsQuestionCount = (part?.groups ?? [])
    .slice(0, groupIndex)
    .reduce((total, group) => total + countGroupQuestions(group), 0);

  return partQuestionStartIndex + previousGroupsQuestionCount;
}
