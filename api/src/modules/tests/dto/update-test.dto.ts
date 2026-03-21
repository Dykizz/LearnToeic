import { OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  IsPositive,
  ValidateNested,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  CreateGroupMediaDto,
  CreateQuestionDto,
  CreateSwQuestionDto,
  CreateQuestionGroupDto,
  CreateTestPartDto,
  CreateTestDto,
} from './create-test.dto.js';

export class UpdateGroupMediaDto extends PartialType(CreateGroupMediaDto) {
  @ApiPropertyOptional({
    description: 'id → update | undefined → create',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  id?: number;
}

export class UpdateQuestionDto extends PartialType(CreateQuestionDto) {
  @ApiPropertyOptional({
    description: 'id → update | undefined → create',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  id?: number;
}

export class UpdateSwQuestionDto extends PartialType(CreateSwQuestionDto) {
  @ApiPropertyOptional({
    description: 'id → update | undefined → create',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  id?: number;
}

export class UpdateQuestionGroupDto extends PartialType(
  OmitType(CreateQuestionGroupDto, [
    'media',
    'questions',
    'swQuestions',
  ] as const),
) {
  @ApiPropertyOptional({
    description: 'id → update | undefined → create',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  id?: number;

  @ApiPropertyOptional({ type: [UpdateGroupMediaDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateGroupMediaDto)
  media?: UpdateGroupMediaDto[];

  @ApiPropertyOptional({ type: [UpdateQuestionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateQuestionDto)
  questions?: UpdateQuestionDto[];

  @ApiPropertyOptional({ type: [UpdateSwQuestionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateSwQuestionDto)
  swQuestions?: UpdateSwQuestionDto[];
}

export class UpdateTestPartDto extends PartialType(
  OmitType(CreateTestPartDto, ['groups'] as const),
) {
  @ApiPropertyOptional({
    description: 'id → update | undefined → create',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  id?: number;

  @ApiPropertyOptional({ type: [UpdateQuestionGroupDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateQuestionGroupDto)
  groups?: UpdateQuestionGroupDto[];
}

export class UpdateTestDto extends PartialType(
  OmitType(CreateTestDto, ['parts'] as const),
) {
  @ApiPropertyOptional({
    type: [UpdateTestPartDto],
    description:
      'undefined → chỉ update metadata. [...] → sync toàn bộ cây (update/create/delete).',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateTestPartDto)
  parts?: UpdateTestPartDto[];
}
