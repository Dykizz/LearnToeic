// ─── Enums ───────────────────────────────────────────────────────────────────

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

// ─── Query params ─────────────────────────────────────────────────────────────

export interface IGetTestsQuery {
  page?: number;
  limit?: number;
  search?: string;
  skill?: TestSkill;
  isPublished?: boolean;
}

export interface IPracticeQuestion {
  id: number;
  ordering: number;
  questionText?: string | null;
  optionA?: string | null;
  optionB?: string | null;
  optionC?: string | null;
  optionD?: string | null;
}

export interface IPracticeSwQuestion {
  id: number;
  ordering: number;
  skill: PartSkill;
  questionText?: string | null;
  responseType: ResponseType;
  audioUrl?: string | null;
}

export interface IPracticeGroup {
  id: number;
  ordering: number;
  contextNote?: string | null;
  transcript?: string | null;
  media: IGroupMedia[];
  questions: IPracticeQuestion[];
  swQuestions: IPracticeSwQuestion[];
}

export interface IPracticePart {
  id: number;
  partNumber: number;
  skill: PartSkill;
  title?: string | null;
  instructions?: string | null;
  instructionAudioUrl?: string | null;
  ordering: number;
  groups: IPracticeGroup[];
}

export interface IPracticeTest extends ITestBase {
  parts: IPracticePart[];
}

export interface IGetPracticeTestQuery {
  parts?: number[];
}
