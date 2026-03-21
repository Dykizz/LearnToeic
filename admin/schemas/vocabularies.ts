import {
  VocabularySetSource,
  VocabularySetVisibility,
} from "@/types/vocabularies";
import { z } from "zod";

export const vocabularyItemSchema = z.object({
  id: z.number().int().positive().optional(),
  word: z
    .string()
    .min(1, "Từ vựng không được để trống")
    .max(50, "Tối đa 50 ký tự"),
  meaning: z
    .string()
    .min(1, "Nghĩa không được để trống")
    .max(100, "Tối đa 100 ký tự"),
  partOfSpeech: z.string(),
  pronunciation: z.string(),
  exampleSentence: z.string().optional(),
  meaningExample: z.string().optional(),
  difficulty: z.coerce.number().int().min(1, "Tối thiểu 1").max(6, "Tối đa 6"),
});

export const createVocabularySetSchema = z.object({
  name: z
    .string()
    .min(1, "Tên bộ từ không được để trống")
    .max(200, "Tối đa 200 ký tự"),
  description: z.string().max(500, "Tối đa 500 ký tự").optional(),
  vocabularies: z.array(vocabularyItemSchema).min(1, "Cần ít nhất 1 từ vựng"),
});

export const adminCreateVocabularySetSchema = createVocabularySetSchema.extend({
  source: z.nativeEnum(VocabularySetSource).optional(),
  visibility: z.nativeEnum(VocabularySetVisibility).optional(),
});

export type CreateVocabularySetFormValues = z.infer<
  typeof createVocabularySetSchema
>;
export type VocabularyItemFormValues = z.infer<typeof vocabularyItemSchema>;

export type AdminCreateVocabularySetFormValues = z.infer<
  typeof adminCreateVocabularySetSchema
>;
