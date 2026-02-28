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

export interface IVocabularySet {
  id: number;
  name: string;
  description?: string | null;
  language: string;
  isPublic: boolean;
  totalVocabularies: number;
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

export interface ICreateVocabularySetPayload {
  name: string;
  description?: string;
  language: string;
  isPublic?: boolean;
  vocabularies: ICreateVocabularyPayload[];
}
