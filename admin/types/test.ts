// ─── Enums ───────────────────────────────────────────────────────────────────

import { IPaginationQuery } from "./pagination";

export enum TestSkill {
  LR = "LR",
  SW = "SW",
}

export enum PartSkill {
  LISTENING = "LISTENING",
  READING = "READING",
  SPEAKING = "SPEAKING",
  WRITING = "WRITING",
}

export enum MediaType {
  AUDIO = "AUDIO",
  IMAGE = "IMAGE",
  PASSAGE = "PASSAGE",
}

export enum ResponseType {
  AUDIO = "AUDIO",
  TEXT = "TEXT",
}

// ─── Response (read) ─────────────────────────────────────────────────────────

export interface IGroupMedia {
  id: number;
  mediaType: MediaType;
  url?: string | null;
  content?: string | null;
  title?: string | null;
  ordering: number;
}

export interface IQuestion {
  id: number;
  ordering: number;
  questionText?: string | null;
  optionA?: string | null;
  optionB?: string | null;
  optionC?: string | null;
  optionD?: string | null;
  correctAnswer?: string | null;
  explanation?: string | null;
  questionTranslation?: string | null;
}

export interface ISwQuestion {
  id: number;
  ordering: number;
  skill: PartSkill;
  questionText?: string | null;
  audioUrl?: string | null;
  responseType: ResponseType;
  sampleAnswer?: string | null;
}

export interface IQuestionGroup {
  id: number;
  ordering: number;
  contextNote?: string | null;
  transcript?: string | null;
  translation?: string | null;
  media: IGroupMedia[];
  questions: IQuestion[];
  swQuestions: ISwQuestion[];
}

export interface ITestPart {
  id: number;
  partNumber: number;
  skill: PartSkill;
  title?: string | null;
  instructions?: string | null;
  instructionAudioUrl?: string | null;
  ordering: number;
  groups: IQuestionGroup[];
}

export interface ITestBase {
  id: number;
  title: string;
  source?: string | null;
  slug: string;
  skill: TestSkill;
  description?: string | null;
  isPublished: boolean;
  totalParts: number;
  totalQuestions: number;
  createdAt: string;
}

export interface ITestDetail extends ITestBase {
  parts: ITestPart[];
}

// ─── Request — Create (không có id) ──────────────────────────────────────────

export interface ICreateGroupMediaPayload {
  mediaType: MediaType;
  url?: string;
  content?: string;
  title?: string;
  ordering: number;
}

export interface ICreateQuestionPayload {
  ordering: number;
  questionText?: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  correctAnswer?: "A" | "B" | "C" | "D";
  explanation?: string;
  questionTranslation?: string;
}

export interface ICreateSwQuestionPayload {
  ordering: number;
  skill: PartSkill;
  questionText?: string;
  audioUrl?: string;
  responseType: ResponseType;
  sampleAnswer?: string;
}

export interface ICreateQuestionGroupPayload {
  ordering: number;
  contextNote?: string;
  transcript?: string;
  translation?: string;
  media?: ICreateGroupMediaPayload[];
  questions?: ICreateQuestionPayload[];
  swQuestions?: ICreateSwQuestionPayload[];
}

export interface ICreateTestPartPayload {
  partNumber: number;
  skill: PartSkill;
  title?: string;
  instructions?: string;
  instructionAudioUrl?: string;
  ordering: number;
  groups: ICreateQuestionGroupPayload[];
}

export interface ICreateTestPayload {
  title: string;
  source?: string;
  slug?: string;
  skill: TestSkill;
  description?: string;
  isPublished?: boolean;
  parts: ICreateTestPartPayload[];
}

// ─── Request — Update (có id để backend diff) ─────────────────────────────────

export interface IUpdateGroupMediaPayload extends ICreateGroupMediaPayload {
  id?: number; // có → update, không có → create
}

export interface IUpdateQuestionPayload extends ICreateQuestionPayload {
  id?: number;
}

export interface IUpdateSwQuestionPayload extends ICreateSwQuestionPayload {
  id?: number;
}

export interface IUpdateQuestionGroupPayload {
  id?: number;
  ordering: number;
  contextNote?: string;
  transcript?: string;
  translation?: string;
  media?: IUpdateGroupMediaPayload[];
  questions?: IUpdateQuestionPayload[];
  swQuestions?: IUpdateSwQuestionPayload[];
}

export interface IUpdateTestPartPayload {
  id?: number;
  partNumber: number;
  skill: PartSkill;
  title?: string;
  instructions?: string;
  instructionAudioUrl?: string;
  ordering: number;
  groups: IUpdateQuestionGroupPayload[];
}

export interface IUpdateTestPayload {
  title?: string;
  source?: string;
  slug?: string;
  skill?: TestSkill;
  description?: string;
  isPublished?: boolean;
  parts?: IUpdateTestPartPayload[];
}

// ─── Query params ─────────────────────────────────────────────────────────────

export interface IGetTestsQuery extends IPaginationQuery {
  skill?: TestSkill;
  isPublished?: boolean;
}

// ─── Request — Update (có id để backend diff) ─────────────────────────────────

export interface IUpdateGroupMediaPayload extends ICreateGroupMediaPayload {
  id?: number;
}

export interface IUpdateQuestionPayload extends ICreateQuestionPayload {
  id?: number;
}

export interface IUpdateSwQuestionPayload extends ICreateSwQuestionPayload {
  id?: number;
}

export interface IUpdateQuestionGroupPayload {
  id?: number;
  ordering: number;
  contextNote?: string;
  transcript?: string;
  translation?: string;
  media?: IUpdateGroupMediaPayload[];
  questions?: IUpdateQuestionPayload[];
  swQuestions?: IUpdateSwQuestionPayload[];
}

export interface IUpdateTestPartPayload {
  id?: number;
  partNumber: number;
  skill: PartSkill;
  title?: string;
  instructions?: string;
  instructionAudioUrl?: string;
  ordering: number;
  groups: IUpdateQuestionGroupPayload[];
}

export interface IUpdateTestPayload {
  title?: string;
  source?: string;
  slug?: string;
  skill?: TestSkill;
  description?: string;
  isPublished?: boolean;
  parts?: IUpdateTestPartPayload[];
}
