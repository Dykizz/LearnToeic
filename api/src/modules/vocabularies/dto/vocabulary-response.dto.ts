import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VocabularyDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'abandon' })
  word!: string;

  @ApiProperty({ example: 'bỏ rơi, từ bỏ' })
  meaning!: string;

  @ApiPropertyOptional({ example: 'verb' })
  partOfSpeech?: string;

  @ApiPropertyOptional({ example: '/əˈbændən/' })
  pronunciation?: string;

  @ApiPropertyOptional({ example: 'He abandoned his car in the snow.' })
  exampleSentence?: string | null;

  @ApiPropertyOptional({ example: 'Anh ấy đã bỏ lại chiếc xe trong tuyết.' })
  meaningExample?: string | null;

  @ApiProperty({ example: 3, description: '1 = A1 ... 6 = C2' })
  difficulty!: number;

  @ApiProperty()
  createdAt!: Date;
}

export class VocabularySetBaseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'TOEIC 600 - Unit 1' })
  name!: string;

  @ApiPropertyOptional({ example: 'Từ vựng TOEIC thông dụng nhất' })
  description?: string | null;

  @ApiProperty({ example: 'en' })
  language!: string;

  @ApiProperty({ example: false })
  isPublic!: boolean;

  @ApiProperty({ example: 10, description: 'Số lượng từ trong bộ' })
  totalVocabularies!: number;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class VocabularySetDetailDto extends VocabularySetBaseDto {
  @ApiProperty({ type: [VocabularyDto] })
  vocabularies!: VocabularyDto[];
}
