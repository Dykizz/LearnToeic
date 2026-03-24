import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsInt, IsOptional } from 'class-validator';
import { TestSkill } from '../../../generated/prisma/enums.js';
import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto.js';

export class GetTestsQueryParam extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: TestSkill, description: 'Lọc theo kỹ năng' })
  @IsOptional()
  @IsEnum(TestSkill)
  declare skill?: TestSkill;

  @ApiPropertyOptional({
    description: 'Lọc theo trạng thái công khai',
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  declare isPublished?: boolean;
}

export class GetTestDetailQuery {
  @ApiPropertyOptional({
    description: 'Các part muốn lấy, VD: 1,2,3',
    example: '1,3,5',
  })
  @IsOptional()
  @Transform(({ value }) =>
    String(value)
      .split(',')
      .map(Number)
      .filter((n) => Number.isInteger(n) && n > 0),
  )
  @IsArray()
  @IsInt({ each: true })
  declare parts?: number[];
}
