import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { STAGE } from '../../../generated/prisma/client.js';
import { VocabularyDto } from '../../../modules/vocabularies/dto/vocabulary-response.dto.js';

// ─── Learning (FE-managed session) ───────────────────────────────────────────

export class LearningProgressMetaDto {
  @ApiProperty({ enum: STAGE, example: STAGE.LEARNING })
  stage!: STAGE;

  @ApiProperty({ example: 2.5, description: 'Hệ số dễ khởi đầu (SM-2)' })
  easeFactor!: number;

  @ApiProperty({ example: 0 })
  totalReviews!: number;

  @ApiProperty({ example: 0 })
  correctReviews!: number;

  constructor(data: any) {
    this.stage = data.stage;
    this.easeFactor = data.easeFactor;
    this.totalReviews = data.totalReviews;
    this.correctReviews = data.correctReviews;
  }
}

export class LearningCardDto extends VocabularyDto {
  @ApiProperty({ type: LearningProgressMetaDto })
  progress!: LearningProgressMetaDto;

  constructor(partial: any) {
    super(partial);
    this.progress = new LearningProgressMetaDto(partial.progress);
  }
}

// ─── Review (SM-2 DB-managed) ─────────────────────────────────────────────────

export class ProgressMetaDto {
  @ApiProperty({ enum: STAGE, description: 'Trạng thái học' })
  stage!: STAGE;

  @ApiProperty({ example: 6, description: 'Số ngày đến lần ôn tiếp theo' })
  intervalDays!: number;

  @ApiProperty({ example: 3, description: 'Số lần đã ôn liên tiếp thành công' })
  repetitions!: number;

  @ApiProperty({ example: 2.5, description: 'Hệ số dễ (SM-2)' })
  easeFactor!: number;

  @ApiProperty({ description: 'Ngày ôn tiếp theo' })
  dueDate!: Date;

  @ApiProperty({ example: 10 })
  totalReviews!: number;

  @ApiProperty({ example: 8 })
  correctReviews!: number;

  @ApiPropertyOptional({ example: true, nullable: true })
  lastReviewResult?: boolean | null;

  constructor(data: any) {
    this.stage = data.stage;
    this.intervalDays = data.intervalDays;
    this.repetitions = data.repetitions;
    this.easeFactor = data.easeFactor;
    this.dueDate = data.dueDate;
    this.totalReviews = data.totalReviews;
    this.correctReviews = data.correctReviews;
    this.lastReviewResult = data.lastReviewResult;
  }
}

export class ReviewCardDto extends VocabularyDto {
  @ApiProperty({ type: ProgressMetaDto })
  progress!: ProgressMetaDto;

  constructor(partial: any) {
    super(partial);
    this.progress = new ProgressMetaDto(partial.progress);
  }
}

// ─── Overview ─────────────────────────────────────────────────────────────────

export class TodayOverviewDto {
  @ApiProperty({ description: 'Số từ cần ôn tập hôm nay (dueDate hôm nay)' })
  dueCount!: number;

  @ApiProperty({ description: 'Số từ đang trong giai đoạn LEARNING' })
  learningCount!: number;

  @ApiProperty({ description: 'Số từ đang trong giai đoạn REVIEWING' })
  reviewingCount!: number;

  @ApiProperty({ description: 'Số từ đã MASTERED' })
  masteredCount!: number;

  @ApiProperty({ description: 'Chuỗi ngày học liên tiếp hiện tại' })
  currentStreak!: number;

  @ApiProperty({ example: 20, description: 'Mục tiêu số từ mỗi ngày' })
  dailyGoal!: number;

  @ApiProperty({ description: 'Số từ mới đã học xong hôm nay' })
  learnedTodayCount!: number;

  constructor(data: any) {
    this.dueCount = data.dueCount;
    this.learningCount = data.learningCount ?? 0;
    this.reviewingCount = data.reviewingCount ?? 0;
    this.masteredCount = data.masteredCount ?? 0;
    this.currentStreak = data.currentStreak ?? 0;
    this.dailyGoal = data.dailyGoal ?? 20;
    this.learnedTodayCount = data.learnedTodayCount ?? 0;
  }
}

// ─── My sets progress ───────────────────────────────────────────────────────────────

export class MySetInfoDto {
  @ApiProperty({ example: 1, description: 'ID bộ từ vựng' })
  id!: number;

  @ApiProperty({ example: 'TOEIC 900', description: 'Tên bộ từ vựng' })
  name!: string;

  @ApiPropertyOptional({
    example: 'Từ vựng luyện thi TOEIC band 900',
    nullable: true,
  })
  description!: string | null;

  constructor(data: any) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
  }
}

export class MySetProgressDto {
  @ApiProperty({ example: 1, description: 'ID bộ từ vựng' })
  setId!: number;

  @ApiProperty({ type: MySetInfoDto })
  set!: MySetInfoDto;

  @ApiProperty({ example: 100, description: 'Tổng số từ trong bộ' })
  totalWords!: number;

  @ApiProperty({
    example: 42,
    description: 'Số từ đã học xong (stage != LEARNING)',
  })
  learnedWords!: number;

  @ApiProperty({ example: 42, description: 'Phần trăm tiến độ (0-100)' })
  progressPercent!: number;

  constructor(data: any) {
    this.setId = data.setId;
    this.set = new MySetInfoDto(data.set);
    this.totalWords = data.totalWords;
    this.learnedWords = data.learnedWords;
    this.progressPercent =
      data.totalWords > 0
        ? Math.round((data.learnedWords / data.totalWords) * 100)
        : 0;
  }
}

// ─── Mark ─────────────────────────────────────────────────────────────────────────────────

export class SubmitReviewResponseDto extends VocabularyDto {
  @ApiProperty({ type: ProgressMetaDto })
  progress!: ProgressMetaDto;
}
