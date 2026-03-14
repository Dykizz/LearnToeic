import type { CreateTestFormValues } from "@/schemas/test";
import { MediaType, PartSkill, ResponseType } from "@/types/test";
import { getPartFormConfig } from "./config";

// ─── Types ───────────────────────────────────────────────────────────────────

export type LrQuestion =
  CreateTestFormValues["parts"][0]["groups"][0]["questions"][0];
export type SwQuestion =
  CreateTestFormValues["parts"][0]["groups"][0]["swQuestions"][0];
export type GroupMedia =
  CreateTestFormValues["parts"][0]["groups"][0]["media"][0];

// ─── Part templates ───────────────────────────────────────────────────────────

export const LR_PARTS: CreateTestFormValues["parts"] = [
  {
    partNumber: 1,
    skill: PartSkill.LISTENING,
    title: "Part 1 - Photographs",
    ordering: 1,
    groups: [],
    instructions:
      "Look at a picture in your test book and listen to four statements. Choose the statement that best describes what you see.",
  },
  {
    partNumber: 2,
    skill: PartSkill.LISTENING,
    title: "Part 2 - Question-Response",
    ordering: 2,
    groups: [],
    instructions:
      "Listen and choose the best response to a question or statement.",
  },
  {
    partNumber: 3,
    skill: PartSkill.LISTENING,
    title: "Part 3 - Short Conversations",
    ordering: 3,
    groups: [],
    instructions: "Listen to short conversations and answer the questions.",
  },
  {
    partNumber: 4,
    skill: PartSkill.LISTENING,
    title: "Part 4 - Short Talks",
    ordering: 4,
    groups: [],
    instructions: "Listen to short talks and answer the questions.",
  },
  {
    partNumber: 5,
    skill: PartSkill.READING,
    title: "Part 5 - Incomplete Sentences",
    ordering: 5,
    groups: [],
    instructions: "Choose the best word or phrase to complete each sentence.",
  },
  {
    partNumber: 6,
    skill: PartSkill.READING,
    title: "Part 6 - Text Completion",
    ordering: 6,
    groups: [],
    instructions:
      "Read the texts and choose the best word, phrase, or sentence for each blank.",
  },
  {
    partNumber: 7,
    skill: PartSkill.READING,
    title: "Part 7 - Reading Comprehension",
    ordering: 7,
    groups: [],
    instructions: "Read the passages and answer the questions that follow.",
  },
];

export const SW_PARTS: CreateTestFormValues["parts"] = [
  {
    partNumber: 1,
    skill: PartSkill.SPEAKING,
    title: "Speaking 1 - Read a Text Aloud",
    ordering: 1,
    groups: [],
    instructions: "Read the following text aloud.",
  },
  {
    partNumber: 2,
    skill: PartSkill.SPEAKING,
    title: "Speaking 2 - Describe a Picture",
    ordering: 2,
    groups: [],
    instructions: "Describe the picture in as much detail as possible.",
  },
  {
    partNumber: 3,
    skill: PartSkill.SPEAKING,
    title: "Speaking 3 - Respond to Questions",
    ordering: 3,
    groups: [],
    instructions: "Answer questions about a familiar topic.",
  },
  {
    partNumber: 4,
    skill: PartSkill.SPEAKING,
    title: "Speaking 4 - Respond to Questions Using Information Provided",
    ordering: 4,
    groups: [],
    instructions: "Use the provided information to answer the questions.",
  },
  {
    partNumber: 5,
    skill: PartSkill.SPEAKING,
    title: "Speaking 5 - Express an Opinion",
    ordering: 5,
    groups: [],
    instructions: "Express and defend your opinion on a given topic.",
  },
  {
    partNumber: 1,
    skill: PartSkill.WRITING,
    title: "Writing 1 - Write a Sentence Based on a Picture",
    ordering: 6,
    groups: [],
    instructions:
      "Write ONE sentence about a picture using the two words or phrases given.",
  },
  {
    partNumber: 2,
    skill: PartSkill.WRITING,
    title: "Writing 2 - Respond to a Written Request",
    ordering: 7,
    groups: [],
    instructions: "Read the e-mail and write a response in 100-150 words.",
  },
  {
    partNumber: 3,
    skill: PartSkill.WRITING,
    title: "Writing 3 - Write an Essay",
    ordering: 8,
    groups: [],
    instructions:
      "Write an essay in response to a question. You have 30 minutes to plan and write your essay. Your response will be judged on the quality of your writing and how well your response addresses the topic.",
  },
];

// ─── Required question counts per part (chuẩn TOEIC) ─────────────────────────
export const PART_REQUIRED: Record<string, { count: number; hint: string }> = {
  "LISTENING-1": { count: 6, hint: "6 câu - mỗi câu 1 ảnh" },
  "LISTENING-2": { count: 25, hint: "25 câu - 1 câu hỏi / 1 câu trả lời" },
  "LISTENING-3": { count: 39, hint: "39 câu - 13 hội thoại x 3 câu" },
  "LISTENING-4": { count: 30, hint: "30 câu - 10 đoạn độc thoại x 3 câu" },
  "READING-5": { count: 30, hint: "30 câu điền vào chỗ trống" },
  "READING-6": { count: 16, hint: "16 câu - 4 đoạn văn x 4 câu" },
  "READING-7": { count: 54, hint: "54 câu đọc hiểu đơn / đôi / ba passage" },
  "SPEAKING-1": { count: 2, hint: "2 câu - đọc to đoạn văn" },
  "SPEAKING-2": { count: 2, hint: "2 câu - mô tả hình ảnh" },
  "SPEAKING-3": { count: 3, hint: "3 câu - trả lời câu hỏi" },
  "SPEAKING-4": { count: 3, hint: "3 câu - trả lời dựa trên thông tin" },
  "SPEAKING-5": { count: 1, hint: "1 câu - trình bày quan điểm" },
  "WRITING-1": { count: 5, hint: "5 câu - viết câu mô tả hình" },
  "WRITING-2": { count: 2, hint: "2 câu - phúc đáp email" },
  "WRITING-3": { count: 1, hint: "1 câu viết essay" },
};

export function getPartRequired(skill: string, partNumber: number) {
  return PART_REQUIRED[`${skill}-${partNumber}`] ?? null;
}

// ─── Per-part group config (controls what GroupCard renders) ──────────────────

export const MEDIA_TYPE_LABEL: Record<MediaType, string> = {
  AUDIO: MediaType.AUDIO,
  IMAGE: "Hình ảnh",
  PASSAGE: "Đoạn văn",
};

// ─── Display helpers ──────────────────────────────────────────────────────────

export const SKILL_SHORT: Record<string, string> = {
  LISTENING: "L",
  READING: "R",
  SPEAKING: "S",
  WRITING: "W",
};

// ─── Item factories ───────────────────────────────────────────────────────────

export function newLrQ(ordering: number): LrQuestion {
  return {
    ordering,
    questionText: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctAnswer: "A",
    explanation: "",
  };
}

export function newSwQ(
  ordering: number,
  skill: PartSkill,
  responseType: ResponseType = ResponseType.AUDIO,
): SwQuestion {
  return {
    ordering,
    skill,
    questionText: "",
    audioUrl: "",
    responseType,
    sampleAnswer: "",
  };
}

export function newMedia(ordering: number, mediaType: MediaType): GroupMedia {
  return { ordering, mediaType, url: "", content: "", title: "" };
}

export function defaultGroup(
  skill: PartSkill,
  partNumber: number,
  ordering: number,
) {
  const partConfig = getPartFormConfig(skill, partNumber);
  const base = {
    ordering,
    contextNote: "",
    media: [] as GroupMedia[],
    questions: [] as LrQuestion[],
    swQuestions: [] as SwQuestion[],
  };

  return {
    ...base,
    media: partConfig.media.fixedMedia.map((mediaType, index) =>
      newMedia(index + 1, mediaType),
    ),
    questions: partConfig.lrQuestions.enabled
      ? Array.from(
          { length: partConfig.lrQuestions.defaultCount },
          (_, index) => newLrQ(index + 1),
        )
      : [],
    swQuestions: partConfig.swQuestions.enabled
      ? Array.from(
          { length: partConfig.swQuestions.defaultCount },
          (_, index) =>
            newSwQ(
              index + 1,
              skill,
              partConfig.swQuestions.defaultResponseType,
            ),
        )
      : [],
  };
}
