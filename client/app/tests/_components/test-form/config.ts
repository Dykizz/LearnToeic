import { MediaType, PartSkill, ResponseType } from "@/types/test";

type QuestionOption = "A" | "B" | "C" | "D";
type PartConfigKey = `${PartSkill}-${number}`;

type MediaConfig = {
  fixedMedia: MediaType[];
  allowAddMedia: boolean;
  addMediaType?: MediaType;
};

type GroupFieldConfig = {
  showTranscript: boolean;
  showTranslation: boolean;
};

type LrQuestionConfig = {
  enabled: boolean;
  defaultCount: number;
  optionLabels: readonly QuestionOption[];
  allowManualAppend: boolean;
  showQuestionTranslation: boolean;
  showExplanation: boolean;
};

type SwQuestionConfig = {
  enabled: boolean;
  defaultCount: number;
  itemLabel: string;
  defaultResponseType: ResponseType;
  showAudioUpload: boolean;
};

export type PartFormConfig = {
  isSwPart: boolean;
  media: MediaConfig;
  groupFields: GroupFieldConfig;
  lrQuestions: LrQuestionConfig;
  swQuestions: SwQuestionConfig;
};

const DEFAULT_LR_OPTIONS = ["A", "B", "C", "D"] as const;

const DISABLED_LR_QUESTION_CONFIG: LrQuestionConfig = {
  enabled: false,
  defaultCount: 0,
  optionLabels: DEFAULT_LR_OPTIONS,
  allowManualAppend: false,
  showQuestionTranslation: false,
  showExplanation: false,
};

const DISABLED_SW_QUESTION_CONFIG: SwQuestionConfig = {
  enabled: false,
  defaultCount: 0,
  itemLabel: "Câu nói",
  defaultResponseType: ResponseType.AUDIO,
  showAudioUpload: false,
};

const DEFAULT_PART_FORM_CONFIG: PartFormConfig = {
  isSwPart: false,
  media: {
    fixedMedia: [],
    allowAddMedia: true,
    addMediaType: MediaType.AUDIO,
  },
  groupFields: {
    showTranscript: false,
    showTranslation: false,
  },
  lrQuestions: {
    enabled: true,
    defaultCount: 1,
    optionLabels: DEFAULT_LR_OPTIONS,
    allowManualAppend: true,
    showQuestionTranslation: false,
    showExplanation: false,
  },
  swQuestions: DISABLED_SW_QUESTION_CONFIG,
};

const PART_FORM_CONFIG: Record<PartConfigKey, PartFormConfig> = {
  "LISTENING-1": {
    isSwPart: false,
    media: {
      fixedMedia: [MediaType.AUDIO, MediaType.IMAGE],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: true, showTranslation: true },
    lrQuestions: {
      enabled: true,
      defaultCount: 1,
      optionLabels: DEFAULT_LR_OPTIONS,
      allowManualAppend: true,
      showQuestionTranslation: false,
      showExplanation: false,
    },
    swQuestions: DISABLED_SW_QUESTION_CONFIG,
  },
  "LISTENING-2": {
    isSwPart: false,
    media: {
      fixedMedia: [MediaType.AUDIO],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: true, showTranslation: true },
    lrQuestions: {
      enabled: true,
      defaultCount: 1,
      optionLabels: ["A", "B", "C"],
      allowManualAppend: true,
      showQuestionTranslation: false,
      showExplanation: false,
    },
    swQuestions: DISABLED_SW_QUESTION_CONFIG,
  },
  "LISTENING-3": {
    isSwPart: false,
    media: {
      fixedMedia: [MediaType.AUDIO],
      allowAddMedia: true,
      addMediaType: MediaType.IMAGE,
    },
    groupFields: { showTranscript: true, showTranslation: true },
    lrQuestions: {
      enabled: true,
      defaultCount: 3,
      optionLabels: DEFAULT_LR_OPTIONS,
      allowManualAppend: true,
      showQuestionTranslation: true,
      showExplanation: true,
    },
    swQuestions: DISABLED_SW_QUESTION_CONFIG,
  },
  "LISTENING-4": {
    isSwPart: false,
    media: {
      fixedMedia: [MediaType.AUDIO],
      allowAddMedia: true,
      addMediaType: MediaType.IMAGE,
    },
    groupFields: { showTranscript: true, showTranslation: true },
    lrQuestions: {
      enabled: true,
      defaultCount: 3,
      optionLabels: DEFAULT_LR_OPTIONS,
      allowManualAppend: true,
      showQuestionTranslation: true,
      showExplanation: true,
    },
    swQuestions: DISABLED_SW_QUESTION_CONFIG,
  },
  "READING-5": {
    isSwPart: false,
    media: {
      fixedMedia: [],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: false, showTranslation: false },
    lrQuestions: {
      enabled: true,
      defaultCount: 1,
      optionLabels: DEFAULT_LR_OPTIONS,
      allowManualAppend: false,
      showQuestionTranslation: true,
      showExplanation: true,
    },
    swQuestions: DISABLED_SW_QUESTION_CONFIG,
  },
  "READING-6": {
    isSwPart: false,
    media: {
      fixedMedia: [MediaType.IMAGE],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: false, showTranslation: true },
    lrQuestions: {
      enabled: true,
      defaultCount: 4,
      optionLabels: DEFAULT_LR_OPTIONS,
      allowManualAppend: false,
      showQuestionTranslation: true,
      showExplanation: true,
    },
    swQuestions: DISABLED_SW_QUESTION_CONFIG,
  },
  "READING-7": {
    isSwPart: false,
    media: {
      fixedMedia: [MediaType.IMAGE],
      allowAddMedia: true,
      addMediaType: MediaType.IMAGE,
    },
    groupFields: { showTranscript: false, showTranslation: true },
    lrQuestions: {
      enabled: true,
      defaultCount: 3,
      optionLabels: DEFAULT_LR_OPTIONS,
      allowManualAppend: false,
      showQuestionTranslation: true,
      showExplanation: true,
    },
    swQuestions: DISABLED_SW_QUESTION_CONFIG,
  },
  "SPEAKING-1": {
    isSwPart: true,
    media: {
      fixedMedia: [MediaType.PASSAGE],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: false, showTranslation: false },
    lrQuestions: DISABLED_LR_QUESTION_CONFIG,
    swQuestions: {
      enabled: true,
      defaultCount: 1,
      itemLabel: "Câu nói",
      defaultResponseType: ResponseType.AUDIO,
      showAudioUpload: false,
    },
  },
  "SPEAKING-2": {
    isSwPart: true,
    media: {
      fixedMedia: [MediaType.IMAGE],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: false, showTranslation: false },
    lrQuestions: DISABLED_LR_QUESTION_CONFIG,
    swQuestions: {
      enabled: true,
      defaultCount: 1,
      itemLabel: "Câu nói",
      defaultResponseType: ResponseType.AUDIO,
      showAudioUpload: false,
    },
  },
  "SPEAKING-3": {
    isSwPart: true,
    media: {
      fixedMedia: [MediaType.PASSAGE],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: false, showTranslation: false },
    lrQuestions: DISABLED_LR_QUESTION_CONFIG,
    swQuestions: {
      enabled: true,
      defaultCount: 2,
      itemLabel: "Câu nói",
      defaultResponseType: ResponseType.AUDIO,
      showAudioUpload: true,
    },
  },
  "SPEAKING-4": {
    isSwPart: true,
    media: {
      fixedMedia: [MediaType.IMAGE],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: false, showTranslation: false },
    lrQuestions: DISABLED_LR_QUESTION_CONFIG,
    swQuestions: {
      enabled: true,
      defaultCount: 3,
      itemLabel: "Câu nói",
      defaultResponseType: ResponseType.AUDIO,
      showAudioUpload: true,
    },
  },
  "SPEAKING-5": {
    isSwPart: true,
    media: {
      fixedMedia: [MediaType.PASSAGE],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: false, showTranslation: false },
    lrQuestions: DISABLED_LR_QUESTION_CONFIG,
    swQuestions: {
      enabled: true,
      defaultCount: 1,
      itemLabel: "Câu nói",
      defaultResponseType: ResponseType.AUDIO,
      showAudioUpload: true,
    },
  },
  "WRITING-1": {
    isSwPart: true,
    media: {
      fixedMedia: [MediaType.IMAGE],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: false, showTranslation: false },
    lrQuestions: DISABLED_LR_QUESTION_CONFIG,
    swQuestions: {
      enabled: true,
      defaultCount: 1,
      itemLabel: "Bài viết",
      defaultResponseType: ResponseType.TEXT,
      showAudioUpload: false,
    },
  },
  "WRITING-2": {
    isSwPart: true,
    media: {
      fixedMedia: [MediaType.IMAGE],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: false, showTranslation: false },
    lrQuestions: DISABLED_LR_QUESTION_CONFIG,
    swQuestions: {
      enabled: true,
      defaultCount: 1,
      itemLabel: "Bài viết",
      defaultResponseType: ResponseType.TEXT,
      showAudioUpload: false,
    },
  },
  "WRITING-3": {
    isSwPart: true,
    media: {
      fixedMedia: [MediaType.IMAGE],
      allowAddMedia: false,
    },
    groupFields: { showTranscript: false, showTranslation: false },
    lrQuestions: DISABLED_LR_QUESTION_CONFIG,
    swQuestions: {
      enabled: true,
      defaultCount: 1,
      itemLabel: "Bài viết",
      defaultResponseType: ResponseType.TEXT,
      showAudioUpload: false,
    },
  },
};

export function getPartFormConfig(
  skill: string,
  partNumber: number,
): PartFormConfig {
  return (
    PART_FORM_CONFIG[`${skill}-${partNumber}` as PartConfigKey] ??
    DEFAULT_PART_FORM_CONFIG
  );
}

export function canBulkUploadMedia(config: PartFormConfig) {
  const addMediaType = config.media.addMediaType;
  return (
    config.media.allowAddMedia &&
    (addMediaType === MediaType.AUDIO || addMediaType === MediaType.IMAGE)
  );
}
