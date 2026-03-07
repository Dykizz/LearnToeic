import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { STAGE } from '../../generated/prisma/enums.js';
import { PaginationQueryDto } from '../../common/dtos/pagination-query.dto.js';
import { PaginationMetaDto } from '../../common/dtos/pagination-meta.dto.js';
import { PaginatedResponseDto } from '../../common/dtos/paginated-response.dto.js';
import {
  LearningCardDto,
  MySetProgressDto,
  ReviewCardDto,
  TodayOverviewDto,
} from './dto/learn-vocabularies-response.dto.js';
import { VocabularyDto } from '../vocabularies/dto/vocabulary-response.dto.js';

@Injectable()
export class LearnVocabulariesService {
  constructor(private prismaService: PrismaService) {}

  private startOfToday(): Date {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private startOfTomorrow(): Date {
    const d = this.startOfToday();
    d.setDate(d.getDate() + 1);
    return d;
  }

  private calcNextProgress(
    current: {
      easeFactor: { toString(): string };
      intervalDays: number;
      repetitions: number;
    },
    isCorrect: boolean,
  ) {
    let { intervalDays, repetitions } = current;
    let easeFactor = parseFloat(current.easeFactor.toString());

    if (isCorrect) {
      repetitions += 1;
      if (repetitions === 1) intervalDays = 1;
      else if (repetitions === 2) intervalDays = 6;
      else intervalDays = Math.round(intervalDays * easeFactor);
      easeFactor = Math.max(1.3, easeFactor + 0.1);
    } else {
      repetitions = 0;
      intervalDays = 1;
      easeFactor = Math.max(1.3, easeFactor - 0.2);
    }

    const stage: STAGE =
      isCorrect && intervalDays >= 21 ? STAGE.MASTERED : STAGE.REVIEWING;

    const dueDate = new Date(this.startOfToday());
    dueDate.setDate(dueDate.getDate() + intervalDays);

    return {
      easeFactor: parseFloat(easeFactor.toFixed(2)),
      intervalDays,
      repetitions,
      stage,
      dueDate,
    };
  }

  /**
   * Lấy danh sách bộ từ user đang học, kèm thống kê tiến độ (có phân trang).
   */
  async getMySets(
    userId: number,
    query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<MySetProgressDto>> {
    const where = {
      ownerId: userId,
      ...(query.search && {
        name: { contains: query.search, mode: 'insensitive' as const },
      }),
    };

    const [sets, total] = await this.prismaService.$transaction([
      this.prismaService.vocabularySet.findMany({
        where,
        include: {
          vocabularies: { select: { id: true } },
        },
        orderBy: { createdAt: query.sortOrder },
        skip: query.skip,
        take: query.limit,
      }),
      this.prismaService.vocabularySet.count({ where }),
    ]);

    // Đếm số từ đã learned (stage != LEARNING) trong các bộ ở trang hiện tại
    const setIds = sets.map((s) => s.id);
    const progressCounts =
      await this.prismaService.userVocabularyProgress.groupBy({
        by: ['vocabularyId'],
        where: {
          userId,
          stage: { not: STAGE.LEARNING },
          vocabulary: { setId: { in: setIds } },
        },
        _count: { vocabularyId: true },
      });

    const learnedVocabIds = new Set(progressCounts.map((p) => p.vocabularyId));

    const data: MySetProgressDto[] = sets.map((s) => {
      const totalWords = s.vocabularies.length;
      const learnedWords = s.vocabularies.filter((v) =>
        learnedVocabIds.has(v.id),
      ).length;

      return new MySetProgressDto({
        setId: s.id,
        set: {
          id: s.id,
          name: s.name,
          description: s.description,
        },
        totalWords,
        learnedWords,
      });
    });

    return {
      data,
      meta: new PaginationMetaDto(total, query.page, query.limit),
    };
  }

  async getLearningWords(
    userId: number,
    setId?: number,
  ): Promise<LearningCardDto[]> {
    // Tính số từ có thể học thêm hôm nay dựa trên dailyGoal và learnedTodayCount
    const [settings, learnedTodayCount] = await Promise.all([
      this.prismaService.userSettings.findUnique({ where: { userId } }),
      this.prismaService.userVocabularyProgress.count({
        where: {
          userId,
          learnedAt: {
            gte: this.startOfToday(),
            lt: this.startOfTomorrow(),
          },
        },
      }),
    ]);

    const dailyGoal = settings?.dailyGoal ?? 20;
    const remaining = Math.max(0, dailyGoal - learnedTodayCount);

    const records = await this.prismaService.userVocabularyProgress.findMany({
      where: {
        userId,
        stage: STAGE.LEARNING,
        ...(setId && {
          vocabulary: { setId },
        }),
      },
      include: { vocabulary: true },
      orderBy: { createdAt: 'asc' },
      take: remaining,
    });

    return records.map(
      ({ vocabulary, ...progress }) =>
        new LearningCardDto({
          ...vocabulary,
          progress: {
            stage: progress.stage,
            easeFactor: parseFloat(progress.easeFactor.toString()),
            totalReviews: progress.totalReviews,
            correctReviews: progress.correctReviews,
          },
        }),
    );
  }

  async markAsLearned(
    userId: number,
    vocabularyId: number,
  ): Promise<LearningCardDto> {
    const progress = await this.prismaService.userVocabularyProgress.findUnique(
      { where: { userId_vocabularyId: { userId, vocabularyId } } },
    );
    if (!progress) throw new NotFoundException('Tiến trình học không tồn tại');

    const updated = await this.prismaService.userVocabularyProgress.update({
      where: { userId_vocabularyId: { userId, vocabularyId } },
      data: {
        stage: STAGE.REVIEWING,
        repetitions: 1,
        intervalDays: 1,
        dueDate: this.startOfTomorrow(),
        lastReviewResult: true,
        totalReviews: { increment: 1 },
        correctReviews: { increment: 1 },
        learnedAt: new Date(),
      },
    });

    await this.updateStreak(userId);
    const vocab = await this.prismaService.vocabulary.findUniqueOrThrow({
      where: { id: vocabularyId },
    });

    return new LearningCardDto({
      ...vocab,
      progress: {
        stage: updated.stage,
        easeFactor: parseFloat(updated.easeFactor.toString()),
        totalReviews: updated.totalReviews,
        correctReviews: updated.correctReviews,
      },
    });
  }

  async getUserVocabularyReviewToday(userId: number) {
    const records = await this.prismaService.userVocabularyProgress.findMany({
      where: {
        userId,
        dueDate: { lt: new Date() },
        stage: STAGE.REVIEWING,
      },
      include: { vocabulary: true },
      orderBy: { dueDate: 'asc' },
    });

    return records.map(
      ({ vocabulary, ...progress }) =>
        new ReviewCardDto({
          ...vocabulary,
          progress,
        }),
    );
  }

  async getDistractorPool(
    userId: number,
    excludeIds: number[],
    limit = 30,
  ): Promise<VocabularyDto[]> {
    const records = await this.prismaService.userVocabularyProgress.findMany({
      where: {
        userId,
        vocabularyId: { notIn: excludeIds.length > 0 ? excludeIds : [-1] },
      },
      include: { vocabulary: true },
      orderBy: { totalReviews: 'desc' }, // ưu tiên từ quen thuộc hơn
      take: limit,
    });

    return records.map(({ vocabulary }) => new VocabularyDto(vocabulary));
  }

  async submitReview(userId: number, vocabularyId: number, isCorrect: boolean) {
    const progress = await this.prismaService.userVocabularyProgress.findUnique(
      {
        where: { userId_vocabularyId: { userId, vocabularyId } },
      },
    );
    if (!progress) throw new NotFoundException('Tiến trình học không tồn tại');

    const next = this.calcNextProgress(progress, isCorrect);

    const updated = await this.prismaService.userVocabularyProgress.update({
      where: { userId_vocabularyId: { userId, vocabularyId } },
      data: {
        ...next,
        lastReviewResult: isCorrect,
        totalReviews: { increment: 1 },
        ...(isCorrect ? { correctReviews: { increment: 1 } } : {}),
      },
      include: { vocabulary: true },
    });

    const { vocabulary, ...prog } = updated;
    return new ReviewCardDto({
      ...vocabulary,
      progress: prog,
    });
  }

  /**
   * Lấy thống kê tổng quan của người dùng hôm nay:
   * số từ cần ôn, phân bố stage, streak, daily goal.
   */
  async getStateToday(userId: number): Promise<TodayOverviewDto> {
    const today = this.startOfTomorrow();

    const [dueCount, stageCounts, learnedTodayCount, settings, streak] =
      await Promise.all([
        this.prismaService.userVocabularyProgress.count({
          where: {
            userId,
            dueDate: { lt: new Date() },
            stage: STAGE.REVIEWING,
          },
        }),
        this.prismaService.userVocabularyProgress.groupBy({
          by: ['stage'],
          where: { userId },
          _count: { stage: true },
        }),
        this.prismaService.userVocabularyProgress.count({
          where: {
            userId,
            learnedAt: {
              gte: this.startOfToday(),
              lt: today,
            },
          },
        }),
        this.prismaService.userSettings.findUnique({ where: { userId } }),
        this.prismaService.userStreak.findUnique({ where: { userId } }),
      ]);

    const countByStage = Object.fromEntries(
      stageCounts.map((r) => [r.stage, r._count.stage]),
    ) as Partial<Record<STAGE, number>>;

    return new TodayOverviewDto({
      dueCount,
      learningCount: countByStage[STAGE.LEARNING],
      reviewingCount: countByStage[STAGE.REVIEWING],
      masteredCount: countByStage[STAGE.MASTERED],
      learnedTodayCount,
      currentStreak: streak?.currentStreak,
      dailyGoal: settings?.dailyGoal,
    });
  }

  private async updateStreak(userId: number) {
    const today = new Date();

    const streak = await this.prismaService.userStreak.findUnique({
      where: { userId },
    });

    if (!streak) {
      await this.prismaService.userStreak.create({
        data: {
          userId,
          currentStreak: 1,
          longestStreak: 1,
          lastActivityDate: today,
        },
      });
      return;
    }

    if (streak.lastActivityDate) {
      const lastDay = new Date(streak.lastActivityDate);
      const startOfLastDay = new Date(lastDay);
      const startOfToday = new Date(today);
      startOfToday.setHours(0, 0, 0, 0);
      startOfLastDay.setHours(0, 0, 0, 0);

      const diffDays =
        (startOfToday.getTime() - startOfLastDay.getTime()) /
        (1000 * 60 * 60 * 24);

      if (diffDays === 1) {
        const newStreak = streak.currentStreak + 1;
        await this.prismaService.userStreak.update({
          where: { userId },
          data: {
            currentStreak: newStreak,
            longestStreak: Math.max(streak.longestStreak, newStreak),
            lastActivityDate: today,
          },
        });
        return;
      } else if (diffDays > 1) {
        await this.prismaService.userStreak.update({
          where: { userId },
          data: { currentStreak: 1, lastActivityDate: today },
        });
        return;
      }
    }

    await this.prismaService.userStreak.update({
      where: { userId },
      data: { currentStreak: 1, lastActivityDate: today },
    });
  }

  async updateDailyGoal(userId: number, newGoal: number) {
    return this.prismaService.userSettings.upsert({
      where: { userId },
      create: { userId, dailyGoal: newGoal },
      update: { dailyGoal: newGoal },
    });
  }
}
