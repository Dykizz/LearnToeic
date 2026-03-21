import { MediaType, PartSkill, ResponseType, TestSkill } from "@/types/test";
import { z } from "zod";

const mediaTypeSchema = z.nativeEnum(MediaType);
const partSkillSchema = z.nativeEnum(PartSkill);
const responseTypeSchema = z.nativeEnum(ResponseType);
const testSkillSchema = z.nativeEnum(TestSkill);

export const groupMediaSchema = z.object({
  id: z.number().int().positive().optional(),
  mediaType: mediaTypeSchema,
  url: z.string().optional(),
  content: z.string().optional(),
  title: z.string().optional(),
  ordering: z.number().int().min(0),
});

export const questionSchema = z.object({
  id: z.number().int().positive().optional(),
  ordering: z.number().int().min(1),
  questionText: z.string().optional(),
  optionA: z.string().optional(),
  optionB: z.string().optional(),
  optionC: z.string().optional(),
  optionD: z.string().optional(),
  correctAnswer: z.enum(["A", "B", "C", "D"]).optional(),
  explanation: z.string().optional(),
  questionTranslation: z.string().optional(),
});

export const swQuestionSchema = z.object({
  id: z.number().int().positive().optional(),
  ordering: z.number().int().min(1),
  skill: partSkillSchema,
  questionText: z.string().optional(),
  audioUrl: z.string().optional(),
  responseType: responseTypeSchema,
  sampleAnswer: z.string().optional(),
});

export const questionGroupSchema = z.object({
  id: z.number().int().positive().optional(),
  ordering: z.number().int().min(1),
  contextNote: z.string().optional(),
  transcript: z.string().optional(),
  translation: z.string().optional(),
  media: z.array(groupMediaSchema).default([]),
  questions: z.array(questionSchema).default([]),
  swQuestions: z.array(swQuestionSchema).default([]),
});

export const testPartSchema = z.object({
  id: z.number().int().positive().optional(),
  partNumber: z.number().int().min(1).max(8),
  skill: partSkillSchema,
  title: z.string().optional(),
  instructions: z.string().optional(),
  instructionAudioUrl: z.string().optional(),
  ordering: z.number().int().min(1),
  groups: z.array(questionGroupSchema).default([]),
});

export const createTestSchema = z.object({
  title: z
    .string()
    .min(1, "Tên bài test không được trống")
    .max(200, "Tối đa 200 ký tự"),
  source: z.string().optional(),
  slug: z.string().optional(),
  skill: testSkillSchema,
  description: z.string().optional(),
  isPublished: z.boolean().default(false),
  parts: z.array(testPartSchema).default([]),
});

export type CreateTestFormValues = z.infer<typeof createTestSchema>;
export type TestPartFormValues = z.infer<typeof testPartSchema>;
export type QuestionGroupFormValues = z.infer<typeof questionGroupSchema>;
export type QuestionFormValues = z.infer<typeof questionSchema>;
export type SwQuestionFormValues = z.infer<typeof swQuestionSchema>;
export type GroupMediaFormValues = z.infer<typeof groupMediaSchema>;
