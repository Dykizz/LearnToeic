import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TestsService } from './tests.service.js';
import { CreateTestDto } from './dto/create-test.dto.js';
import { TestBaseDto, TestDetailDto } from './dto/test-response.dto.js';
import { ResponseMessage } from '../../common/decorators/response-message.decorator.js';
import { ApiBaseResponse } from '../../common/decorators/api-base-response.decorator.js';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator.js';
import { PaginatedResponseDto } from '../../common/dtos/paginated-response.dto.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { GetTestsQueryParam } from './dto/test-request.dto.js';

@ApiTags('Tests')
@ApiBearerAuth('access-token')
@Controller('tests')
export class TestsController {
  constructor(private readonly testsService: TestsService) {}

  @Post()
  @ApiOperation({
    summary: 'Tạo bài test mới',
    description:
      'Tạo một bài test hoàn chỉnh kèm các part, nhóm câu hỏi, media và câu hỏi. ' +
      'Slug tự động sinh từ title nếu không truyền vào.',
  })
  @ApiBaseResponse(TestBaseDto, {
    status: 201,
    description: 'Bài test được tạo thành công',
  })
  @ResponseMessage('Bài test được tạo thành công')
  createTest(@Body() dto: CreateTestDto): Promise<TestBaseDto> {
    return this.testsService.createTest(dto);
  }

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Danh sách bài test (phân trang)',
    description:
      'Hỗ trợ lọc theo type, skill, isPublished và tìm kiếm theo title.',
  })
  @ApiPaginatedResponse(TestBaseDto)
  @ResponseMessage('Lấy danh sách bài test thành công')
  getTests(
    @Query() query: GetTestsQueryParam,
  ): Promise<PaginatedResponseDto<TestBaseDto>> {
    return this.testsService.getTests(query);
  }

  @Get(':slug')
  @Public()
  @ApiOperation({
    summary: 'Chi tiết bài test theo slug',
    description:
      'Trả về toàn bộ cây parts → groups → media / questions / swQuestions.',
  })
  @ApiBaseResponse(TestDetailDto, { description: 'Chi tiết bài test' })
  @ResponseMessage('Lấy chi tiết bài test thành công')
  getTestBySlug(@Param('slug') slug: string): Promise<TestDetailDto> {
    return this.testsService.getTestBySlug(slug);
  }
}
