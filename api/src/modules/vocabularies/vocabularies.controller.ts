import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { PaginationQueryDto } from '../../common/dtos/pagination-query.dto.js';
import { CreateVocabularySetDto } from './dto/create-vocabulary-set.dto.js';
import {
  VocabularySetBaseDto,
  VocabularySetDetailDto,
} from './dto/vocabulary-response.dto.js';
import { VocabulariesService } from './vocabularies.service.js';

@ApiTags('Vocabularies')
@Controller('vocabularies')
export class VocabulariesController {
  constructor(private vocabulariesService: VocabulariesService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Tạo bộ từ vựng mới',
    description:
      'Tạo một bộ từ vựng cùng danh sách từ cho người dùng hiện tại.',
  })
  @ApiCreatedResponse({ type: VocabularySetBaseDto })
  createVocabularySet(
    @CurrentUser('id') userId: number,
    @Body() dto: CreateVocabularySetDto,
  ): Promise<VocabularySetBaseDto> {
    return this.vocabulariesService.createVocabularySet(userId, dto);
  }

  @Get('public')
  @Public()
  @ApiOperation({
    summary: 'Lấy danh sách bộ từ vựng công khai',
    description:
      'Trả về danh sách phân trang các bộ từ vựng có isPublic = true.',
  })
  @ApiOkResponse({ description: 'Paginated list of public vocabulary sets' })
  getPublicVocabularySets(@Query() query: PaginationQueryDto) {
    return this.vocabulariesService.getPublicVocabularySets(query);
  }

  @Get('my')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Lấy bộ từ vựng của tôi',
    description:
      'Trả về danh sách phân trang các bộ từ vựng do người dùng hiện tại tạo.',
  })
  @ApiOkResponse({ description: 'Paginated list of my vocabulary sets' })
  getMyVocabularySets(
    @CurrentUser('id') userId: number,
    @Query() query: PaginationQueryDto,
  ) {
    return this.vocabulariesService.getMyVocabularySets(userId, query);
  }

  @Get('saved')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Lấy bộ từ vựng đã lưu',
    description:
      'Trả về danh sách phân trang các bộ từ vựng mà người dùng đã lưu (không phải của họ).',
  })
  @ApiOkResponse({ description: 'Paginated list of saved vocabulary sets' })
  getSavedVocabularySets(
    @CurrentUser('id') userId: number,
    @Query() query: PaginationQueryDto,
  ) {
    return this.vocabulariesService.getSavedVocabularySets(userId, query);
  }

  @Get(':id')
  @Public()
  @ApiOperation({
    summary: 'Lấy chi tiết bộ từ vựng',
    description: 'Trả về chi tiết bộ từ vựng bao gồm danh sách từ.',
  })
  @ApiOkResponse({ type: VocabularySetDetailDto })
  @ApiNotFoundResponse({ description: 'Vocabulary set not found' })
  getVocabularySetById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<VocabularySetDetailDto> {
    return this.vocabulariesService.getVocabularySetById(id);
  }
}
