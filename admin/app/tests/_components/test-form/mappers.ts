import type { ITestDetail } from "@/types/test";
import type { CreateTestFormValues } from "@/schemas/test";

export function mapTestDetailToFormValues(
  detail: ITestDetail,
): CreateTestFormValues {
  return {
    title: detail.title,
    source: detail.source ?? "",
    slug: detail.slug,
    skill: detail.skill,
    description: detail.description ?? "",
    isPublished: detail.isPublished,
    parts: detail.parts.map((part) => ({
      id: part.id,
      partNumber: part.partNumber,
      skill: part.skill,
      title: part.title ?? "",
      instructions: part.instructions ?? "",
      instructionAudioUrl: part.instructionAudioUrl ?? "",
      ordering: part.ordering,
      groups: part.groups.map((group) => ({
        id: group.id,
        ordering: group.ordering,
        contextNote: group.contextNote ?? "",
        transcript: group.transcript ?? "",
        translation: group.translation ?? "",
        media: group.media.map((m) => ({
          id: m.id,
          mediaType: m.mediaType,
          url: m.url ?? "",
          content: m.content ?? "",
          title: m.title ?? "",
          ordering: m.ordering,
        })),
        questions: group.questions.map((q) => ({
          id: q.id,
          ordering: q.ordering,
          questionText: q.questionText ?? "",
          optionA: q.optionA ?? "",
          optionB: q.optionB ?? "",
          optionC: q.optionC ?? "",
          optionD: q.optionD ?? "",
          correctAnswer: (q.correctAnswer ?? undefined) as
            | "A"
            | "B"
            | "C"
            | "D"
            | undefined,
          explanation: q.explanation ?? "",
          questionTranslation: q.questionTranslation ?? "",
        })),
        swQuestions: group.swQuestions.map((sw) => ({
          id: sw.id,
          ordering: sw.ordering,
          skill: sw.skill,
          questionText: sw.questionText ?? "",
          audioUrl: sw.audioUrl ?? "",
          responseType: sw.responseType,
          sampleAnswer: sw.sampleAnswer ?? "",
        })),
      })),
    })),
  };
}
