import type { IVocabulary } from "./vocabularies";

export enum STAGE {
  NEW = "NEW",
  LEARNING = "LEARNING",
  REVIEWING = "REVIEWING",
  MASTERED = "MASTERED",
}

// ─── Learning session (FE-managed) ───────────────────────────────────────────

export interface ILearningProgressMeta {
  stage: STAGE;
  easeFactor: number;
  totalReviews: number;
  correctReviews: number;
}

export interface ILearningCard extends IVocabulary {
  progress: ILearningProgressMeta;
}

// ─── Review session (SM-2 DB-managed) ────────────────────────────────────────

export interface IProgressMeta {
  stage: STAGE;
  intervalDays: number;
  repetitions: number;
  easeFactor: number;
  dueDate: string;
  totalReviews: number;
  correctReviews: number;
  lastReviewResult?: boolean | null;
}

export interface IReviewCard extends IVocabulary {
  progress: IProgressMeta;
}

// ─── Overview ─────────────────────────────────────────────────────────────────

export interface ITodayOverview {
  dueCount: number;
  learningCount: number;
  reviewingCount: number;
  masteredCount: number;
  currentStreak: number;
  learnedTodayCount: number;
  dailyGoal: number;
}

// ─── Requests ─────────────────────────────────────────────────────────────────

export interface ISubmitReviewPayload {
  vocabularyId: number;
  isCorrect: boolean;
}

export interface IMarkAsLearnedPayload {
  vocabularyId: number;
}

// ─── My sets progress ─────────────────────────────────────────────────────────────────────────────

export interface IMySetInfo {
  id: number;
  name: string;
  description: string | null;
}

export interface IMySetProgress {
  setId: number;
  set: IMySetInfo;
  totalWords: number;
  learnedWords: number;
  progressPercent: number;
}
