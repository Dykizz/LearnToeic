import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { LearnVocabulariesService } from './learn-vocabularies.service.js';
import {
  MarkAsLearnedDto,
  SubmitReviewDto,
  UpdateDailyGoalDto,
} from './dto/learn-vocabularies-request.dto.js';
import {
  LearningCardDto,
  ReviewCardDto,
  TodayOverviewDto,
  MySetProgressDto,
} from './dto/learn-vocabularies-response.dto.js';
import { PaginationQueryDto } from '../../common/dtos/pagination-query.dto.js';
import { PaginatedResponseDto } from '../../common/dtos/paginated-response.dto.js';
import { ResponseMessage } from '../../common/decorators/response-message.decorator.js';
import { VocabularyDto } from '../vocabularies/dto/vocabulary-response.dto.js';
import { ApiBaseResponse } from '../../common/decorators/api-base-response.decorator.js';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator.js';

@ApiTags('Learn Vocabularies')
@ApiBearerAuth('access-token')
@Controller('learn-vocabularies')
export class LearnVocabulariesController {
  constructor(
    private readonly learnVocabulariesService: LearnVocabulariesService,
  ) {}

  @Get('learning')
  @ApiOperation({
    summary: 'Lấy danh sách từ đang học (LEARNING)',
    description:
      'FE tự quản lý session: đếm đúng/sai in-memory, khi đạt ngưỡng gọi PATCH /learn-vocabularies/mark-learned. Có thể lọc theo setId. Số từ trả về tự động giới hạn theo dailyGoal còn lại.',
  })
  @ApiBaseResponse(LearningCardDto, {
    isArray: true,
    description: 'Danh sách từ đang học',
  })
  @ResponseMessage('Lấy thành công danh sách từ đang học')
  getLearningWords(
    @CurrentUser('id') userId: number,
    @Query('setId') setId?: string,
  ): Promise<LearningCardDto[]> {
    return this.learnVocabulariesService.getLearningWords(
      userId,
      setId ? parseInt(setId, 10) : undefined,
    );
  }

  @Patch('mark-learned')
  @ApiOperation({
    summary: 'Đánh dấu từ đã học thuộc (LEARNING → REVIEWING)',
    description:
      'FE gọi khi người dùng học đủ ngưỡng. Server chuyển stage sang REVIEWING và lên lịch ôn ngày mai theo SM-2.',
  })
  @ApiBaseResponse(LearningCardDto, { description: 'Đã chuyển sang REVIEWING' })
  @ApiNotFoundResponse({ description: 'Progress không tồn tại' })
  markAsLearned(
    @CurrentUser('id') userId: number,
    @Body() dto: MarkAsLearnedDto,
  ) {
    return this.learnVocabulariesService.markAsLearned(
      userId,
      dto.vocabularyId,
    );
  }

  @Get('review/today')
  @ApiOperation({
    summary: 'Lấy danh sách từ cần ôn hôm nay',
    description:
      'Trả về các từ có dueDate <= hôm nay và chưa ở trạng thái MASTERED, kèm thông tin progress.',
  })
  @ApiBaseResponse(ReviewCardDto, {
    isArray: true,
    description: 'Danh sách từ cần ôn hôm nay',
  })
  getReviewToday(@CurrentUser('id') userId: number): Promise<ReviewCardDto[]> {
    return this.learnVocabulariesService.getUserVocabularyReviewToday(userId);
  }

  @Get('review/distractor-pool')
  @ApiOperation({
    summary: 'Lấy pool từ dùng làm đáp án giả cho quiz ôn tập',
    description:
      'Trả về tối đa 30 từ từ progress của user (mọi stage), loại trừ các ID truyền vào. Dùng để đảm bảo luôn đủ 4 đáp án cho QuizCard.',
  })
  @ApiBaseResponse(VocabularyDto, {
    isArray: true,
    description: 'Distractor pool',
  })
  getDistractorPool(
    @CurrentUser('id') userId: number,
    @Query('exclude') exclude?: string,
  ) {
    const excludeIds = exclude
      ? exclude.split(',').map(Number).filter(Boolean)
      : [];
    return this.learnVocabulariesService.getDistractorPool(userId, excludeIds);
  }

  @Patch('review')
  @ApiOperation({
    summary: 'Ghi nhận kết quả ôn tập',
    description:
      'Cập nhật lịch ôn theo thuật toán SM-2 sau khi người dùng trả lời đúng / sai.',
  })
  @ApiBaseResponse(null, { description: 'Ghi nhận thành công' })
  @ApiNotFoundResponse({ description: 'Progress không tồn tại' })
  async submitReview(
    @CurrentUser('id') userId: number,
    @Body() dto: SubmitReviewDto,
  ) {
    await this.learnVocabulariesService.submitReview(
      userId,
      dto.vocabularyId,
      dto.isCorrect,
    );
  }

  @Get('my-sets')
  @ApiOperation({
    summary: 'Danh sách bộ từ của mình',
    description:
      'Trả về các bộ từ user sở hữu, kèm tổng số từ và số từ đã học (stage != LEARNING).',
  })
  @ApiPaginatedResponse(MySetProgressDto, 'Danh sách bộ từ của mình')
  @ResponseMessage('Lấy thành công danh sách bộ từ')
  getMySets(
    @CurrentUser('id') userId: number,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<MySetProgressDto>> {
    return this.learnVocabulariesService.getMySets(userId, query);
  }

  @Get('overview')
  @ApiOperation({
    summary: 'Thống kê tổng quan hôm nay',
  })
  @ApiBaseResponse(TodayOverviewDto, {
    description: 'Thống kê tổng quan hôm nay',
  })
  @ResponseMessage('Lấy thành công thống kê tổng quan hôm nay')
  getOverview(@CurrentUser('id') userId: number): Promise<TodayOverviewDto> {
    return this.learnVocabulariesService.getStateToday(userId);
  }

  @Patch('settings/daily-goal')
  @ApiOperation({
    summary: 'Cập nhật mục tiêu học từ mới mỗi ngày',
    description:
      'Cập nhật dailyGoal trong UserSettings. Tự động tạo record nếu chưa tồn tại.',
  })
  @ApiBaseResponse(null, {
    description: 'Mục tiêu mới đã được cập nhật',
  })
  @ResponseMessage('Mục tiêu mới đã được cập nhật')
  async updateDailyGoal(
    @CurrentUser('id') userId: number,
    @Body() dto: UpdateDailyGoalDto,
  ) {
    await this.learnVocabulariesService.updateDailyGoal(userId, dto.dailyGoal);
  }
}
