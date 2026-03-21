import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  VocabularySetSource,
  VocabularySetVisibility,
} from '../../../generated/prisma/enums.js';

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

  constructor(partial: any) {
    this.id = partial.id;
    this.word = partial.word;
    this.meaning = partial.meaning;
    this.partOfSpeech = partial.partOfSpeech;
    this.pronunciation = partial.pronunciation;
    this.exampleSentence = partial.exampleSentence;
    this.meaningExample = partial.meaningExample;
    this.difficulty = partial.difficulty;
    this.createdAt = partial.createdAt;
  }
}

export class VocabularySetBaseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'TOEIC 600 - Unit 1' })
  name!: string;

  @ApiPropertyOptional({ example: 'Từ vựng TOEIC thông dụng nhất' })
  description?: string | null;

  @ApiProperty({ example: 10, description: 'Số lượng từ trong bộ' })
  totalVocabularies!: number;

  @ApiProperty({ enum: VocabularySetSource })
  source!: VocabularySetSource;

  @ApiProperty({ enum: VocabularySetVisibility })
  visibility!: VocabularySetVisibility;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;

  constructor(data: any) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
    this.totalVocabularies = data.totalVocabularies;
    this.source = data.source;
    this.visibility = data.visibility;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }
}

export class VocabularySetDetailDto extends VocabularySetBaseDto {
  @ApiProperty({ type: [VocabularyDto] })
  vocabularies!: VocabularyDto[];

  constructor(data: any) {
    super(data);
    this.vocabularies = data.vocabularies.map((v: any) => new VocabularyDto(v));
  }
}
