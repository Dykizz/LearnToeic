import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsPositive, Max, Min } from 'class-validator';

export class SubmitReviewDto {
  @ApiProperty({ example: 1, description: 'ID của từ vựng vừa ôn' })
  @IsInt()
  @IsPositive()
  vocabularyId!: number;

  @ApiProperty({
    example: true,
    description: 'true = trả lời đúng, false = sai',
  })
  @IsBoolean()
  isCorrect!: boolean;
}

export class MarkAsLearnedDto {
  @ApiProperty({
    example: 1,
    description: 'ID của từ vựng FE xác nhận đã học thuộc',
  })
  @IsInt()
  @IsPositive()
  vocabularyId!: number;
}

export class UpdateDailyGoalDto {
  @ApiProperty({
    example: 20,
    description: 'Mục tiêu số từ mới học mỗi ngày',
    minimum: 1,
    maximum: 500,
  })
  @IsInt()
  @Min(1)
  @Max(500)
  dailyGoal!: number;
}
