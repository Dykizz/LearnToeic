import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  VocabularySetSource,
  VocabularySetVisibility,
} from '../../../generated/prisma/enums.js';

export class CreateVocabularyDto {
  @ApiProperty({ example: 'abandon', description: 'Từ vựng tiếng Anh' })
  @IsNotEmpty({ message: 'Từ vựng không được để trống' })
  @IsString({ message: 'Từ vựng phải là một chuỗi' })
  @MinLength(1, { message: 'Từ vựng phải có ít nhất 1 ký tự' })
  @MaxLength(50, { message: 'Từ vựng không được vượt quá 50 ký tự' })
  word!: string;

  @ApiProperty({ example: 'bỏ rơi, từ bỏ', description: 'Nghĩa của từ' })
  @IsNotEmpty({ message: 'Nghĩa không được để trống' })
  @IsString({ message: 'Nghĩa phải là một chuỗi' })
  @MaxLength(100, { message: 'Nghĩa không được vượt quá 100 ký tự' })
  meaning!: string;

  @ApiPropertyOptional({
    example: 'verb',
    description: 'Từ loại (noun, verb, adjective, ...)',
  })
  @IsNotEmpty({ message: 'Từ loại không được để trống' })
  @IsString({
    message: 'Từ loại phải là một chuỗi',
  })
  partOfSpeech!: string;

  @ApiPropertyOptional({ example: '/əˈbændən/', description: 'Phiên âm IPA' })
  @IsNotEmpty({ message: 'Phiên âm không được để trống' })
  @IsString({
    message: 'Phiên âm phải là một chuỗi',
  })
  pronunciation!: string;

  @ApiPropertyOptional({
    example: 'He abandoned his car in the snow.',
    description: 'Câu ví dụ tiếng Anh',
  })
  @IsOptional()
  @IsString({
    message: 'Câu ví dụ phải là một chuỗi',
  })
  exampleSentence?: string;

  @ApiPropertyOptional({
    example: 'Anh ấy đã bỏ lại chiếc xe trong tuyết.',
    description: 'Nghĩa của câu ví dụ',
  })
  @IsOptional()
  @IsString({
    message: 'Nghĩa của câu ví dụ phải là một chuỗi',
  })
  meaningExample?: string;

  @ApiProperty({
    example: 3,
    description: 'Độ khó CEFR (1 = A1, 2 = A2, 3 = B1, 4 = B2, 5 = C1, 6 = C2)',
    minimum: 1,
    maximum: 6,
  })
  @IsInt({ message: 'Độ khó phải là số nguyên' })
  @Min(1, { message: 'Độ khó tối thiểu là 1 (A1)' })
  @Max(6, { message: 'Độ khó tối đa là 6 (C2)' })
  difficulty!: number;
}

export class CreateVocabularySetDto {
  @ApiProperty({ example: 'TOEIC 600 - Unit 1', description: 'Tên bộ từ vựng' })
  @IsNotEmpty({ message: 'Tên bộ từ vựng không được để trống' })
  @IsString()
  @MaxLength(200, { message: 'Tên bộ từ vựng không được vượt quá 200 ký tự' })
  name!: string;

  @ApiPropertyOptional({
    example: 'Từ vựng TOEIC thông dụng nhất',
    description: 'Mô tả bộ từ vựng',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: VocabularySetSource, description: 'Chỉ admin' })
  @IsOptional()
  @IsEnum(VocabularySetSource)
  source?: VocabularySetSource;

  @ApiPropertyOptional({
    enum: VocabularySetVisibility,
    description: 'Chỉ admin',
  })
  @IsOptional()
  @IsEnum(VocabularySetVisibility)
  visibility?: VocabularySetVisibility;

  @ApiProperty({
    type: [CreateVocabularyDto],
    description: 'Danh sách từ vựng trong bộ',
  })
  @IsArray({ message: 'vocabularies phải là một mảng' })
  @ValidateNested({ each: true })
  @Type(() => CreateVocabularyDto)
  vocabularies!: CreateVocabularyDto[];
}

export class UpdateVocabularyDto extends CreateVocabularyDto {
  @ApiPropertyOptional({
    example: 1,
    description:
      'ID từ vựng hiện có - có thì cập nhật tại chỗ, không có thì tạo mới',
  })
  @IsOptional()
  @IsInt()
  id?: number;
}

export class UpdateVocabularySetDto extends CreateVocabularySetDto {
  @ApiProperty({
    type: [UpdateVocabularyDto],
    description:
      'Danh sách từ vựng (từ có id sẽ được cập nhật, không có id sẽ tạo mới, từ bị bỏ sẽ bị xóa)',
  })
  @IsArray({ message: 'vocabularies phải là một mảng' })
  @ValidateNested({ each: true })
  @Type(() => UpdateVocabularyDto)
  declare vocabularies: UpdateVocabularyDto[];
}
