import { IPaginationQuery } from "./pagination";

export interface IVocabulary {
  id: number;
  word: string;
  meaning: string;
  partOfSpeech?: string;
  pronunciation?: string;
  exampleSentence?: string | null;
  meaningExample?: string | null;
  /** Độ khó CEFR: 1 = A1, 2 = A2, 3 = B1, 4 = B2, 5 = C1, 6 = C2 */
  difficulty: number;
  createdAt: string;
}

export enum VocabularySetSource {
  SYSTEM = "SYSTEM",
  USER = "USER",
}

export enum VocabularySetVisibility {
  PUBLIC = "PUBLIC",
  PRIVATE = "PRIVATE",
}

export interface IGetVocabularySetsQuery extends IPaginationQuery {
  source?: VocabularySetSource;
  visibility?: VocabularySetVisibility;
  sortBy?: "name" | "createdAt";
}

export interface IVocabularySet {
  id: number;
  name: string;
  description?: string | null;
  totalVocabularies: number;
  source: VocabularySetSource;
  visibility: VocabularySetVisibility;
  createdAt: string;
  updatedAt: string;
}

export interface IVocabularySetDetail extends IVocabularySet {
  vocabularies: IVocabulary[];
}

export interface ICreateVocabularyPayload {
  word: string;
  meaning: string;
  partOfSpeech?: string;
  pronunciation?: string;
  exampleSentence?: string;
  meaningExample?: string;
  /** 1–6 */
  difficulty: number;
}

export interface IUpdateVocabularyPayload extends ICreateVocabularyPayload {
  id?: number;
}

export interface ICreateVocabularySetPayload {
  name: string;
  description?: string;
  vocabularies: ICreateVocabularyPayload[];
}

export interface IAdminCreateVocabularySetPayload extends ICreateVocabularySetPayload {
  source?: VocabularySetSource;
  visibility?: VocabularySetVisibility;
}

export interface IUpdateVocabularySetPayload {
  name: string;
  description?: string;
  vocabularies: IUpdateVocabularyPayload[];
}

export interface IVocabularySetStats {
  total: number;
  system: number;
  user: number;
  public: number;
  private: number;
}
