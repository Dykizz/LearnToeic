import type { CreateTestFormValues } from "@/schemas/test";
import type { ICreateTestPayload, IUpdateTestPayload } from "@/types/test";

export function buildCreateTestPayload(
  values: CreateTestFormValues,
): ICreateTestPayload {
  return {
    title: values.title,
    source: values.source || undefined,
    slug: values.slug || undefined,
    skill: values.skill,
    description: values.description || undefined,
    isPublished: values.isPublished,
    parts: values.parts.map((part, partIndex) => ({
      partNumber: part.partNumber,
      skill: part.skill,
      title: part.title || undefined,
      instructions: part.instructions || undefined,
      instructionAudioUrl: part.instructionAudioUrl || undefined,
      ordering: partIndex + 1,
      groups: part.groups.map((group, groupIndex) => ({
        ordering: groupIndex + 1,
        contextNote: group.contextNote || undefined,
        transcript: group.transcript || undefined,
        translation: group.translation || undefined,
        media: (group.media ?? []).map((m, i) => ({
          mediaType: m.mediaType,
          url: m.url || undefined,
          content: m.content || undefined,
          title: m.title || undefined,
          ordering: i + 1,
        })),
        questions: (group.questions ?? []).map((q, i) => ({
          ordering: i + 1,
          questionText: q.questionText || undefined,
          optionA: q.optionA || undefined,
          optionB: q.optionB || undefined,
          optionC: q.optionC || undefined,
          optionD: q.optionD || undefined,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation || undefined,
          questionTranslation: q.questionTranslation || undefined,
        })),
        swQuestions: (group.swQuestions ?? []).map((sw, i) => ({
          ordering: i + 1,
          skill: sw.skill,
          questionText: sw.questionText || undefined,
          audioUrl: sw.audioUrl || undefined,
          responseType: sw.responseType,
          sampleAnswer: sw.sampleAnswer || undefined,
        })),
      })),
    })),
  };
}

export function buildUpdateTestPayload(
  values: CreateTestFormValues,
): IUpdateTestPayload {
  return {
    title: values.title,
    source: values.source || undefined,
    slug: values.slug || undefined,
    skill: values.skill,
    description: values.description || undefined,
    isPublished: values.isPublished,
    parts: values.parts.map((part, partIndex) => ({
      id: part.id,
      partNumber: part.partNumber,
      skill: part.skill,
      title: part.title || undefined,
      instructions: part.instructions || undefined,
      instructionAudioUrl: part.instructionAudioUrl || undefined,
      ordering: partIndex + 1,
      groups: part.groups.map((group, groupIndex) => ({
        id: group.id,
        ordering: groupIndex + 1,
        contextNote: group.contextNote || undefined,
        transcript: group.transcript || undefined,
        translation: group.translation || undefined,
        media: (group.media ?? []).map((m, i) => ({
          id: m.id,
          mediaType: m.mediaType,
          url: m.url || undefined,
          content: m.content || undefined,
          title: m.title || undefined,
          ordering: i + 1,
        })),
        questions: (group.questions ?? []).map((q, i) => ({
          id: q.id,
          ordering: i + 1,
          questionText: q.questionText || undefined,
          optionA: q.optionA || undefined,
          optionB: q.optionB || undefined,
          optionC: q.optionC || undefined,
          optionD: q.optionD || undefined,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation || undefined,
          questionTranslation: q.questionTranslation || undefined,
        })),
        swQuestions: (group.swQuestions ?? []).map((sw, i) => ({
          id: sw.id,
          ordering: i + 1,
          skill: sw.skill,
          questionText: sw.questionText || undefined,
          audioUrl: sw.audioUrl || undefined,
          responseType: sw.responseType,
          sampleAnswer: sw.sampleAnswer || undefined,
        })),
      })),
    })),
  };
}
