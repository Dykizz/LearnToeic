import { ApiProperty } from '@nestjs/swagger';

export class VocabularySetStatsDto {
  @ApiProperty({ description: 'Tổng số bộ từ vựng' })
  total: number;

  @ApiProperty({ description: 'Số bộ từ vựng của hệ thống (source = SYSTEM)' })
  system: number;

  @ApiProperty({ description: 'Số bộ từ vựng của người dùng (source = USER)' })
  user: number;

  @ApiProperty({ description: 'Số bộ từ vựng công khai (visibility = PUBLIC)' })
  public: number;

  @ApiProperty({ description: 'Số bộ từ vựng riêng tư (visibility = PRIVATE)' })
  private: number;

  constructor(data: VocabularySetStatsDto) {
    this.total = data.total;
    this.system = data.system;
    this.user = data.user;
    this.public = data.public;
    this.private = data.private;
  }
}
