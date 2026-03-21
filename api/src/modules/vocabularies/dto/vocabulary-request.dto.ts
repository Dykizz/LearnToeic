import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto.js';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional } from 'class-validator';
import {
  VocabularySetSource,
  VocabularySetVisibility,
} from '../../../generated/prisma/enums.js';
import { Transform } from 'class-transformer';

export class GetVocabularySetsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: VocabularySetSource,
    description: 'Chỉ admin mới dùng được',
  })
  @IsOptional()
  @IsEnum(VocabularySetSource)
  declare source?: VocabularySetSource;

  @ApiPropertyOptional({
    enum: VocabularySetVisibility,
    description: 'Chỉ admin mới dùng được',
  })
  @IsOptional()
  @IsEnum(VocabularySetVisibility)
  declare visibility?: VocabularySetVisibility;

  @ApiPropertyOptional({
    description: 'Trường để sắp xếp',
    enum: ['name', 'createdAt'],
  })
  @IsOptional()
  @IsEnum(['name', 'createdAt'])
  @Transform(({ value }) => value || undefined)
  sortBy?: 'name' | 'createdAt';
}
