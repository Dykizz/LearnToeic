import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  MediaType,
  PartSkill,
  ResponseType,
  TestSkill,
  TestType,
} from '../../../generated/prisma/enums.js';

export class CreateGroupMediaDto {
  @ApiProperty({
    enum: MediaType,
    description: 'Loại media: AUDIO | IMAGE | PASSAGE',
    example: MediaType.AUDIO,
  })
  @IsEnum(MediaType)
  mediaType!: MediaType;

  @ApiPropertyOptional({
    description: 'URL cloudinary (audio / image)',
    example:
      'https://res.cloudinary.com/demo/video/upload/v1/learn-toeic/audio/q1.mp3',
  })
  @IsOptional()
  @IsUrl()
  url?: string;

  @ApiPropertyOptional({
    description: 'Nội dung đoạn văn (PASSAGE)',
    example: 'Questions 1–4 refer to the following article...',
  })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ description: 'Tiêu đề media', example: 'Track 01' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiProperty({ description: 'Thứ tự hiển thị trong nhóm', example: 1 })
  @IsInt()
  @Min(1)
  ordering!: number;
}

export class CreateQuestionDto {
  @ApiProperty({ description: 'Thứ tự câu trong nhóm', example: 1 })
  @IsInt()
  @Min(1)
  ordering!: number;

  @ApiPropertyOptional({
    description: 'Nội dung câu hỏi (có thể null ở Part 1)',
    example: 'What is the man doing?',
  })
  @IsOptional()
  @IsString()
  questionText?: string;

  @ApiPropertyOptional({ example: 'He is reading a book.' })
  @IsOptional()
  @IsString()
  optionA?: string;

  @ApiPropertyOptional({ example: 'He is writing a report.' })
  @IsOptional()
  @IsString()
  optionB?: string;

  @ApiPropertyOptional({ example: 'He is talking on the phone.' })
  @IsOptional()
  @IsString()
  optionC?: string;

  @ApiPropertyOptional({ example: 'He is eating lunch.' })
  @IsOptional()
  @IsString()
  optionD?: string;

  @ApiPropertyOptional({
    description: 'Đáp án đúng',
    example: 'A',
    enum: ['A', 'B', 'C', 'D'],
  })
  @IsOptional()
  @IsIn(['A', 'B', 'C', 'D'], {
    message: 'correctAnswer phải là A, B, C hoặc D',
  })
  correctAnswer?: string;

  @ApiPropertyOptional({
    description: 'Giải thích đáp án',
    example: 'The picture shows a man reading at his desk.',
  })
  @IsOptional()
  @IsString()
  explanation?: string;

  @ApiPropertyOptional({
    description: 'Bản dịch câu hỏi',
    example: 'Người đàn ông đang làm gì?',
  })
  @IsOptional()
  @IsString()
  questionTranslation?: string;
}

export class CreateSwQuestionDto {
  @ApiProperty({ description: 'Thứ tự câu trong nhóm', example: 1 })
  @IsInt()
  @Min(1)
  ordering!: number;

  @ApiProperty({
    enum: PartSkill,
    description:
      'Kỹ năng: SPEAKING | WRITING (tùy chọn, chỉ để tương thích FE)',
    example: PartSkill.SPEAKING,
    required: false,
  })
  @IsOptional()
  @IsEnum(PartSkill)
  skill!: PartSkill;

  @ApiPropertyOptional({
    description: 'Nội dung câu hỏi',
    example: 'Describe the image you see.',
  })
  @IsOptional()
  @IsString()
  questionText?: string;

  @ApiProperty({
    enum: ResponseType,
    description: 'Loại phản hồi: AUDIO | TEXT',
    example: ResponseType.AUDIO,
  })
  @IsEnum(ResponseType)
  responseType!: ResponseType;

  @ApiPropertyOptional({
    description: 'Câu trả lời mẫu',
    example: 'The image shows two people discussing in an office.',
  })
  @IsOptional()
  @IsString()
  sampleAnswer?: string;

  @ApiPropertyOptional({
    description: 'URL audio câu hỏi (dùng cho Speaking có phần nghe)',
    example:
      'https://res.cloudinary.com/demo/video/upload/v1/learn-toeic/tests/audio/q5.mp3',
  })
  @IsOptional()
  @IsUrl()
  audioUrl?: string;
}

export class CreateQuestionGroupDto {
  @ApiProperty({ description: 'Thứ tự nhóm trong part', example: 1 })
  @IsInt()
  @Min(1)
  ordering!: number;

  @ApiPropertyOptional({
    description: 'Ghi chú ngữ cảnh (tuỳ chọn)',
    example: 'Questions 1-3 refer to the following conversation.',
  })
  @IsOptional()
  @IsString()
  contextNote?: string;

  @ApiPropertyOptional({
    description: 'Script audio (transcript cho phần nghe)',
    example: 'Man: Have you seen the latest report? Woman: Not yet...',
  })
  @IsOptional()
  @IsString()
  transcript?: string;

  @ApiPropertyOptional({
    description: 'Bản dịch tiếng Việt của đoạn hội thoại / đoạn văn',
    example: 'Nam: Anh đã đọc báo cáo mới nhất chưa? Nữ: Chưa...',
  })
  @IsOptional()
  @IsString()
  translation?: string;

  @ApiPropertyOptional({
    type: [CreateGroupMediaDto],
    description: 'Danh sách media đính kèm nhóm (audio, image, passage)',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateGroupMediaDto)
  media?: CreateGroupMediaDto[];

  @ApiPropertyOptional({
    type: [CreateQuestionDto],
    description: 'Câu hỏi trắc nghiệm (Listening / Reading)',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQuestionDto)
  questions?: CreateQuestionDto[];

  @ApiPropertyOptional({
    type: [CreateSwQuestionDto],
    description: 'Câu hỏi Speaking / Writing (AI-scored)',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSwQuestionDto)
  swQuestions?: CreateSwQuestionDto[];
}

export class CreateTestPartDto {
  @ApiProperty({
    description: 'Số part (1-7 với LR | 1-5 với Speaking | 1-2 với Writing)',
    example: 1,
  })
  @IsInt()
  @Min(1)
  partNumber!: number;

  @ApiProperty({
    enum: PartSkill,
    description: 'Kỹ năng của part',
    example: PartSkill.LISTENING,
  })
  @IsEnum(PartSkill)
  skill!: PartSkill;

  @ApiPropertyOptional({
    description: 'Tiêu đề part',
    example: 'Part 1: Photographs',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({
    description: 'Hướng dẫn làm bài',
    example:
      'For each question, you will hear four statements. Choose the one that best describes the picture.',
  })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiPropertyOptional({
    description: 'URL audio chỉ dẫn cho part (Cloudinary)',
    example:
      'https://res.cloudinary.com/demo/video/upload/v1/learn-toeic/tests/audio/part1_directions.mp3',
  })
  @IsOptional()
  @IsString({ message: 'instructionAudioUrl phải là một URL hợp lệ' })
  instructionAudioUrl?: string;

  @ApiProperty({ description: 'Thứ tự part trong bài thi', example: 1 })
  @IsInt()
  @Min(1)
  ordering!: number;

  @ApiProperty({
    type: [CreateQuestionGroupDto],
    description: 'Danh sách nhóm câu hỏi trong part',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQuestionGroupDto)
  groups!: CreateQuestionGroupDto[];
}

export class CreateTestDto {
  @ApiProperty({ description: 'Tiêu đề bài test', example: 'ETS 2024 Test 01' })
  @IsString()
  @MaxLength(300)
  title!: string;

  @ApiPropertyOptional({
    description: 'Nguồn đề thi',
    example: 'ETS',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  source?: string;

  @ApiPropertyOptional({
    description: 'Slug URL (tự động sinh từ title nếu bỏ trống)',
    example: 'ets-2024-test-01',
  })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  slug?: string;

  @ApiProperty({
    enum: TestType,
    description: 'Loại test: FULL_TEST | PRACTICE',
    example: TestType.FULL_TEST,
  })
  @IsEnum(TestType)
  type!: TestType;

  @ApiProperty({
    enum: TestSkill,
    description:
      'Kỹ năng: LR (Listening-Reading) | SW (Speaking-Writing) | MIXED',
    example: TestSkill.LR,
  })
  @IsEnum(TestSkill)
  skill!: TestSkill;

  @ApiPropertyOptional({
    description: 'Mô tả bài test',
    example: 'Đề thi TOEIC ETS 2024 – Test 01 đầy đủ 200 câu.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Công khai bài test ngay sau khi tạo',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiProperty({
    type: [CreateTestPartDto],
    description: 'Danh sách các part của bài test',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTestPartDto)
  parts!: CreateTestPartDto[];
}
