import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { PaginationQueryDto } from '../../common/dtos/pagination-query.dto.js';
import {
  CreateVocabularySetDto,
  UpdateVocabularySetDto,
} from './dto/create-vocabulary-set.dto.js';
import {
  VocabularySetBaseDto,
  VocabularySetDetailDto,
} from './dto/vocabulary-response.dto.js';
import { VocabulariesService } from './vocabularies.service.js';
import { ResponseMessage } from '../../common/decorators/response-message.decorator.js';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator.js';
import { ApiBaseResponse } from '../../common/decorators/api-base-response.decorator.js';
import { GetVocabularySetsQueryDto } from './dto/vocabulary-request.dto.js';
import { JWTPayload } from '../auth/dto/jwt-payload.dto.js';
import { VocabularySetStatsDto } from './dto/vocabulary-set-stats.dto.js';

@ApiTags('Vocabularies')
@ApiBearerAuth('access-token')
@Controller('vocabularies')
export class VocabulariesController {
  constructor(private vocabulariesService: VocabulariesService) {}

  @Post()
  @ApiOperation({
    summary: 'Tạo bộ từ vựng mới',
    description:
      'Tạo một bộ từ vựng cùng danh sách từ cho người dùng hiện tại.',
  })
  @ApiBaseResponse(VocabularySetBaseDto, {
    status: 201,
    description: 'Bộ từ vựng được tạo thành công',
  })
  @ResponseMessage('Bộ từ vựng được tạo thành công')
  createVocabularySet(
    @CurrentUser() user: JWTPayload,
    @Body() dto: CreateVocabularySetDto,
  ): Promise<VocabularySetBaseDto> {
    return this.vocabulariesService.createVocabularySet(user, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Lấy bộ từ vựng ',
    description:
      'Admin có thể lấy tất cả bộ từ vựng, người dùng thường chỉ lấy được bộ từ vựng công khai ',
  })
  @ApiPaginatedResponse(VocabularySetBaseDto, 'Danh sách bộ từ vựng')
  @ResponseMessage('Lấy thành công danh sách bộ từ vựng')
  getVocabularySets(
    @Query() query: GetVocabularySetsQueryDto,
    @CurrentUser() user: JWTPayload,
  ) {
    return this.vocabulariesService.getVocabularySets(query, user);
  }

  @Get('my')
  @ApiOperation({
    summary: 'Lấy bộ từ vựng của tôi',
    description:
      'Trả về danh sách phân trang các bộ từ vựng do người dùng hiện tại tạo.',
  })
  @ApiPaginatedResponse(
    VocabularySetBaseDto,
    'Danh sách bộ từ vựng của người dùng',
  )
  @ResponseMessage('Lấy thành công danh sách bộ từ vựng của bạn')
  getMyVocabularySets(
    @CurrentUser('id') userId: number,
    @Query() query: PaginationQueryDto,
  ) {
    return this.vocabulariesService.getMyVocabularySets(userId, query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Thống kê bộ từ vựng' })
  @ApiBaseResponse(VocabularySetStatsDto, {
    description: 'Thống kê bộ từ vựng',
  })
  @ResponseMessage('Lấy thống kê thành công')
  getVocabularySetStats(): Promise<VocabularySetStatsDto> {
    return this.vocabulariesService.getVocabularySetStats();
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Cập nhật bộ từ vựng',
    description:
      'Cập nhật thông tin và danh sách từ vựng. Từ có id sẽ được cập nhật tại chỗ, từ không có id sẽ được tạo mới, từ bị bỏ sẽ bị xóa.',
  })
  @ApiBaseResponse(VocabularySetBaseDto, { description: 'Cập nhật thành công' })
  updateVocabularySet(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) setId: number,
    @Body() dto: UpdateVocabularySetDto,
  ): Promise<VocabularySetBaseDto> {
    return this.vocabulariesService.updateVocabularySet(userId, setId, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Xóa bộ từ vựng',
    description: 'Xóa bộ từ vựng và toàn bộ từ vựng trong đó (chỉ chủ sở hữu).',
  })
  @ApiBaseResponse(null, { status: 200, description: 'Xóa thành công' })
  deleteVocabularySet(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) setId: number,
  ): Promise<void> {
    return this.vocabulariesService.deleteVocabularySet(userId, setId);
  }

  @Get(':id')
  @Public()
  @ApiOperation({
    summary: 'Lấy chi tiết bộ từ vựng',
    description: 'Trả về chi tiết bộ từ vựng bao gồm danh sách từ.',
  })
  @ApiBaseResponse(VocabularySetDetailDto, {
    description: 'Chi tiết bộ từ vựng',
  })
  getVocabularySetById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<VocabularySetDetailDto> {
    return this.vocabulariesService.getVocabularySetById(id);
  }
}
