import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  MediaType,
  PartSkill,
  ResponseType,
  TestSkill,
} from '../../../generated/prisma/enums.js';

type RawGroupMedia = {
  id: number;
  mediaType: MediaType;
  url: string | null;
  content: string | null;
  title: string | null;
  ordering: number;
};

type RawQuestion = {
  id: number;
  ordering: number;
  questionText: string | null;
  optionA: string | null;
  optionB: string | null;
  optionC: string | null;
  optionD: string | null;
  correctAnswer: string | null;
  explanation: string | null;
  questionTranslation: string | null;
};

type RawSwQuestion = {
  id: number;
  ordering: number;
  questionText: string | null;
  audioUrl: string | null;
  responseType: ResponseType;
  sampleAnswerText: string | null;
};

type RawQuestionGroup = {
  id: number;
  ordering: number;
  contextNote: string | null;
  transcript: string | null;
  translation: string | null;
  media: RawGroupMedia[];
  questions: RawQuestion[];
  swQuestions: RawSwQuestion[];
};

type RawTestPart = {
  id: number;
  partNumber: number;
  skill: PartSkill;
  title: string | null;
  instructions: string | null;
  instructionAudioUrl: string | null;
  ordering: number;
  groups: RawQuestionGroup[];
};

type RawTestBase = {
  id: number;
  title: string;
  source: string | null;
  slug: string;
  skill: TestSkill;
  description: string | null;
  isPublished: boolean;
  totalParts: number;
  totalQuestions: number;
  createdAt: Date;
};

type RawTestDetail = RawTestBase & {
  parts: RawTestPart[];
};

export class GroupMediaResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ enum: MediaType, example: MediaType.AUDIO })
  mediaType!: MediaType;

  @ApiPropertyOptional({
    example:
      'https://res.cloudinary.com/demo/video/upload/v1/learn-toeic/audio/q1.mp3',
  })
  url?: string | null;

  @ApiPropertyOptional({
    example:
      'Questions 1-4 refer to the following article about renewable energy...',
  })
  content?: string | null;

  @ApiPropertyOptional({ example: 'Track 01' })
  title?: string | null;

  @ApiProperty({ example: 1 })
  ordering!: number;

  constructor(data: RawGroupMedia) {
    this.id = data.id;
    this.mediaType = data.mediaType;
    this.url = data.url;
    this.content = data.content;
    this.title = data.title;
    this.ordering = data.ordering;
  }
}

export class QuestionResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 1 })
  ordering!: number;

  @ApiPropertyOptional({ example: 'What is the man doing?' })
  questionText?: string | null;

  @ApiPropertyOptional({ example: 'He is reading a book.' })
  optionA?: string | null;

  @ApiPropertyOptional({ example: 'He is writing a report.' })
  optionB?: string | null;

  @ApiPropertyOptional({ example: 'He is talking on the phone.' })
  optionC?: string | null;

  @ApiPropertyOptional({ example: 'He is eating lunch.' })
  optionD?: string | null;

  @ApiPropertyOptional({ example: 'A' })
  correctAnswer?: string | null;

  @ApiPropertyOptional({
    example: 'The picture shows a man reading at his desk.',
  })
  explanation?: string | null;

  @ApiPropertyOptional({
    example: 'Dich cau hoi: Nguoi dan ong dang lam gi?',
  })
  questionTranslation?: string | null;

  constructor(data: RawQuestion) {
    this.id = data.id;
    this.ordering = data.ordering;
    this.questionText = data.questionText;
    this.optionA = data.optionA;
    this.optionB = data.optionB;
    this.optionC = data.optionC;
    this.optionD = data.optionD;
    this.correctAnswer = data.correctAnswer;
    this.explanation = data.explanation;
    this.questionTranslation = data.questionTranslation;
  }
}

export class SwQuestionResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 1 })
  ordering!: number;

  @ApiProperty({ enum: PartSkill, example: PartSkill.SPEAKING })
  skill!: PartSkill;

  @ApiPropertyOptional({ example: 'Describe the image you see.' })
  questionText?: string | null;

  @ApiProperty({ enum: ResponseType, example: ResponseType.AUDIO })
  responseType!: ResponseType;

  @ApiPropertyOptional({
    example: 'The image shows two people discussing in an office.',
  })
  sampleAnswer?: string | null;

  @ApiPropertyOptional({
    example:
      'https://res.cloudinary.com/demo/video/upload/v1/learn-toeic/tests/audio/q5.mp3',
  })
  audioUrl?: string | null;

  constructor(data: RawSwQuestion, partSkill: PartSkill) {
    this.id = data.id;
    this.ordering = data.ordering;
    this.skill = partSkill;
    this.questionText = data.questionText;
    this.responseType = data.responseType;
    this.sampleAnswer = data.sampleAnswerText;
    this.audioUrl = data.audioUrl;
  }
}

export class QuestionGroupResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 1 })
  ordering!: number;

  @ApiPropertyOptional({
    example: 'Questions 1-3 refer to the following conversation.',
  })
  contextNote?: string | null;

  @ApiPropertyOptional()
  transcript?: string | null;

  @ApiPropertyOptional()
  translation?: string | null;

  @ApiProperty({ type: [GroupMediaResponseDto] })
  media!: GroupMediaResponseDto[];

  @ApiProperty({ type: [QuestionResponseDto] })
  questions!: QuestionResponseDto[];

  @ApiProperty({ type: [SwQuestionResponseDto] })
  swQuestions!: SwQuestionResponseDto[];

  constructor(data: RawQuestionGroup, partSkill: PartSkill) {
    this.id = data.id;
    this.ordering = data.ordering;
    this.contextNote = data.contextNote;
    this.transcript = data.transcript;
    this.translation = data.translation;
    this.media = data.media.map((item) => new GroupMediaResponseDto(item));
    this.questions = data.questions.map(
      (item) => new QuestionResponseDto(item),
    );
    this.swQuestions = data.swQuestions.map(
      (item) => new SwQuestionResponseDto(item, partSkill),
    );
  }
}

export class TestPartResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({
    example: 1,
    description: '1-7 (LR) | 1-5 (Speaking) | 1-2 (Writing)',
  })
  partNumber!: number;

  @ApiProperty({ enum: PartSkill, example: PartSkill.LISTENING })
  skill!: PartSkill;

  @ApiPropertyOptional({ example: 'Part 1: Photographs' })
  title?: string | null;

  @ApiPropertyOptional({
    example:
      'For each question, you will hear four statements about a picture. Choose the one that best describes the picture.',
  })
  instructions?: string | null;

  @ApiPropertyOptional({
    example:
      'https://res.cloudinary.com/demo/video/upload/v1/learn-toeic/tests/audio/part1_directions.mp3',
  })
  instructionAudioUrl?: string | null;

  @ApiProperty({ example: 1 })
  ordering!: number;

  @ApiProperty({ type: [QuestionGroupResponseDto] })
  groups!: QuestionGroupResponseDto[];

  constructor(data: RawTestPart) {
    this.id = data.id;
    this.partNumber = data.partNumber;
    this.skill = data.skill;
    this.title = data.title;
    this.instructions = data.instructions;
    this.instructionAudioUrl = data.instructionAudioUrl;
    this.ordering = data.ordering;
    this.groups = data.groups.map(
      (item) => new QuestionGroupResponseDto(item, data.skill),
    );
  }
}

export class TestBaseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'ETS 2024 Test 01' })
  title!: string;

  @ApiPropertyOptional({ example: 'ETS' })
  source?: string | null;

  @ApiProperty({ example: 'ets-2024-test-01' })
  slug!: string;

  @ApiProperty({ enum: TestSkill, example: TestSkill.LR })
  skill!: TestSkill;

  @ApiPropertyOptional({
    example: 'De thi TOEIC ETS 2024 - Test 01 day du 200 cau.',
  })
  description?: string | null;

  @ApiProperty({ example: false })
  isPublished!: boolean;

  @ApiProperty({ example: 7, description: 'Tong so part trong bai test' })
  totalParts!: number;

  @ApiProperty({
    example: 200,
    description: 'Tong so cau hoi (LR) + SW trong bai test',
  })
  totalQuestions!: number;

  @ApiProperty({ example: '2026-03-07T00:00:00.000Z' })
  createdAt!: Date;

  constructor(data: RawTestBase) {
    this.id = data.id;
    this.title = data.title;
    this.source = data.source;
    this.slug = data.slug;
    this.skill = data.skill;
    this.description = data.description;
    this.isPublished = data.isPublished;
    this.totalParts = data.totalParts;
    this.totalQuestions = data.totalQuestions;
    this.createdAt = data.createdAt;
  }
}

export class TestDetailDto extends TestBaseDto {
  @ApiProperty({ type: [TestPartResponseDto] })
  parts!: TestPartResponseDto[];

  constructor(data: RawTestDetail) {
    super(data);
    this.parts = data.parts.map((item) => new TestPartResponseDto(item));
    this.totalParts = this.parts.length;
    this.totalQuestions = this.parts.reduce(
      (partTotal, part) =>
        partTotal +
        part.groups.reduce(
          (groupTotal, group) =>
            groupTotal + group.questions.length + group.swQuestions.length,
          0,
        ),
      0,
    );
  }
}

export { TestDetailDto as TestResponseDto };

export class PracticeQuestionDto {
  id: number;
  ordering: number;
  questionText?: string | null;
  optionA?: string | null;
  optionB?: string | null;
  optionC?: string | null;
  optionD?: string | null;

  constructor(data: RawQuestion) {
    this.id = data.id;
    this.ordering = data.ordering;
    this.questionText = data.questionText;
    this.optionA = data.optionA;
    this.optionB = data.optionB;
    this.optionC = data.optionC;
    this.optionD = data.optionD;
  }
}

export class PracticeSwQuestionDto {
  id: number;
  ordering: number;
  skill: PartSkill;
  questionText?: string | null;
  responseType: ResponseType;
  audioUrl?: string | null;

  constructor(data: RawSwQuestion, partSkill: PartSkill) {
    this.id = data.id;
    this.ordering = data.ordering;
    this.skill = partSkill;
    this.questionText = data.questionText;
    this.responseType = data.responseType;
    this.audioUrl = data.audioUrl;
  }
}

export class PracticeGroupDto {
  id: number;
  ordering: number;
  contextNote?: string | null;
  transcript?: string | null;
  media: GroupMediaResponseDto[];
  questions: PracticeQuestionDto[];
  swQuestions: PracticeSwQuestionDto[];

  constructor(data: RawQuestionGroup, partSkill: PartSkill) {
    this.id = data.id;
    this.ordering = data.ordering;
    this.contextNote = data.contextNote;
    this.transcript = data.transcript;
    this.media = data.media.map((m) => new GroupMediaResponseDto(m));
    this.questions = data.questions.map((q) => new PracticeQuestionDto(q));
    this.swQuestions = data.swQuestions.map(
      (sw) => new PracticeSwQuestionDto(sw, partSkill),
    );
  }
}

export class PracticePartDto {
  id: number;
  partNumber: number;
  skill: PartSkill;
  title?: string | null;
  instructions?: string | null;
  instructionAudioUrl?: string | null;
  ordering: number;
  groups: PracticeGroupDto[];

  constructor(data: RawTestPart) {
    this.id = data.id;
    this.partNumber = data.partNumber;
    this.skill = data.skill;
    this.title = data.title;
    this.instructions = data.instructions;
    this.instructionAudioUrl = data.instructionAudioUrl;
    this.ordering = data.ordering;
    this.groups = data.groups.map((g) => new PracticeGroupDto(g, data.skill));
  }
}

export class PracticeTestDto extends TestBaseDto {
  parts: PracticePartDto[];

  constructor(data: RawTestDetail) {
    super(data);
    this.parts = data.parts.map((p) => new PracticePartDto(p));
    this.totalParts = this.parts.length;
    this.totalQuestions = this.parts.reduce(
      (sum, p) =>
        sum +
        p.groups.reduce(
          (gs, g) => gs + g.questions.length + g.swQuestions.length,
          0,
        ),
      0,
    );
  }
}
