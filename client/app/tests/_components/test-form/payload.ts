import type { CreateTestFormValues } from "@/schemas/test";
import type { ICreateTestPayload } from "@/types/test";

export function buildCreateTestPayload(
  values: CreateTestFormValues,
): ICreateTestPayload {
  return {
    ...values,
    parts: values.parts.map((part, partIndex) => ({
      ...part,
      ordering: partIndex + 1,
      groups: part.groups.map((group, groupIndex) => ({
        ...group,
        ordering: groupIndex + 1,
        media: (group.media ?? []).map((media, mediaIndex) => ({
          ...media,
          ordering: mediaIndex + 1,
        })),
        questions: (group.questions ?? []).map((question, questionIndex) => ({
          ...question,
          ordering: questionIndex + 1,
        })),
        swQuestions: (group.swQuestions ?? []).map(
          (question, questionIndex) => ({
            ...question,
            ordering: questionIndex + 1,
          }),
        ),
      })),
    })),
  };
}
