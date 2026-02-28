import { VocabularyItemFormValues } from "../../schemas/vocabularies";

export const LANGUAGES = [
  { value: "en", label: "Tiếng Anh" },
  { value: "ja", label: "Tiếng Nhật" },
  { value: "ko", label: "Tiếng Hàn" },
  { value: "zh", label: "Tiếng Trung" },
  { value: "fr", label: "Tiếng Pháp" },
];

export const DEFAULT_VOCAB: VocabularyItemFormValues = {
  word: "",
  meaning: "",
  partOfSpeech: "",
  pronunciation: "",
  exampleSentence: "",
  meaningExample: "",
  difficulty: 3,
};
