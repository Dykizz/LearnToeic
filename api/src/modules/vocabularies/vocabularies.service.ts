import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PaginationMetaDto } from '../../common/dtos/pagination-meta.dto.js';
import { PaginatedResponseDto } from '../../common/dtos/paginated-response.dto.js';
import { PaginationQueryDto } from '../../common/dtos/pagination-query.dto.js';
import {
  CreateVocabularySetDto,
  UpdateVocabularySetDto,
} from './dto/create-vocabulary-set.dto.js';
import {
  VocabularySetBaseDto,
  VocabularySetDetailDto,
} from './dto/vocabulary-response.dto.js';
import {
  STAGE,
  VocabularySetSource,
  VocabularySetVisibility,
} from '../../generated/prisma/enums.js';
import { GetVocabularySetsQueryDto } from './dto/vocabulary-request.dto.js';
import { Role } from '@prisma/client';
import { IJwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { JWTPayload } from '../auth/dto/jwt-payload.dto.js';
import { VocabularySetStatsDto } from './dto/vocabulary-set-stats.dto.js';

const VOCABULARY_SET_BASE_SELECT = {
  id: true,
  name: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  source: true,
  visibility: true,
  _count: { select: { vocabularies: true } },
} as const;

@Injectable()
export class VocabulariesService {
  constructor(private prismaService: PrismaService) {}

  private buildDefaultProgress(vocabDifficulty: number) {
    const dueDate = new Date();
    dueDate.setHours(0, 0, 0, 0);
    return {
      easeFactor: parseFloat((2.8 - vocabDifficulty * 0.1).toFixed(2)),
      repetitions: 0,
      intervalDays: 0,
      lastReviewResult: null,
      stage: STAGE.LEARNING,
      correctReviews: 0,
      totalReviews: 0,
      dueDate,
    };
  }

  async createVocabularySet(
    user: JWTPayload,
    data: CreateVocabularySetDto,
  ): Promise<VocabularySetBaseDto> {
    const { name, description, vocabularies } = data;
    const isAdmin = user.role === Role.ADMIN;

    const source = isAdmin
      ? (data.source ?? VocabularySetSource.SYSTEM)
      : VocabularySetSource.USER;
    const visibility = isAdmin
      ? (data.visibility ?? VocabularySetVisibility.PRIVATE)
      : VocabularySetVisibility.PRIVATE;

    const set = await this.prismaService.$transaction(async (tx) => {
      // 1. Create the vocabulary set
      const newSet = await tx.vocabularySet.create({
        data: {
          name,
          description,
          source,
          visibility,
          ...(isAdmin ? {} : { owner: { connect: { id: user.id } } }),
        },
        select: { id: true },
      });

      // 2. Create each vocabulary with setId, collect for progress creation
      const createdVocabs: { id: number; difficulty: number }[] = [];
      for (const v of vocabularies) {
        const vocab = await tx.vocabulary.create({
          data: {
            setId: newSet.id,
            word: v.word,
            meaning: v.meaning,
            partOfSpeech: v.partOfSpeech,
            pronunciation: v.pronunciation,
            exampleSentence: v.exampleSentence,
            meaningExample: v.meaningExample,
            difficulty: v.difficulty,
          },
          select: { id: true, difficulty: true },
        });
        createdVocabs.push(vocab);
      }

      // 3. Create progress for every word
      await tx.userVocabularyProgress.createMany({
        data: createdVocabs.map((v) => ({
          userId: user.id,
          vocabularyId: v.id,
          ...this.buildDefaultProgress(v.difficulty),
        })),
        skipDuplicates: true,
      });

      return tx.vocabularySet.findUniqueOrThrow({
        where: { id: newSet.id },
        select: VOCABULARY_SET_BASE_SELECT,
      });
    });

    return new VocabularySetBaseDto({
      ...set,
      totalVocabularies: set._count.vocabularies,
    });
  }

  async getVocabularySets(
    query: GetVocabularySetsQueryDto,
    user: IJwtPayload,
  ): Promise<PaginatedResponseDto<VocabularySetBaseDto>> {
    const isAdmin = user.role === Role.ADMIN;

    const where = {
      ...(!isAdmin && {
        source: VocabularySetSource.SYSTEM,
        visibility: VocabularySetVisibility.PUBLIC,
      }),
      ...(isAdmin && query.source && { source: query.source }),
      ...(isAdmin && query.visibility && { visibility: query.visibility }),
      ...(query.search && {
        name: { contains: query.search, mode: 'insensitive' as const },
      }),
    };
    const [sets, total] = await this.prismaService.$transaction([
      this.prismaService.vocabularySet.findMany({
        where,
        select: VOCABULARY_SET_BASE_SELECT,
        orderBy: query.sortBy
          ? { [query.sortBy]: query.sortOrder ?? 'asc' }
          : undefined,
        skip: query.skip,
        take: query.limit,
      }),
      this.prismaService.vocabularySet.count({ where }),
    ]);

    return {
      data: sets.map(
        (s) =>
          new VocabularySetBaseDto({
            ...s,
            totalVocabularies: s._count.vocabularies,
          }),
      ),
      meta: new PaginationMetaDto(total, query.page, query.limit),
    };
  }

  async getMyVocabularySets(
    userId: number,
    query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<VocabularySetBaseDto>> {
    const where = {
      ownerId: userId,
      ...(query.search && {
        name: { contains: query.search, mode: 'insensitive' as const },
      }),
    };

    const [sets, total] = await this.prismaService.$transaction([
      this.prismaService.vocabularySet.findMany({
        where,
        select: VOCABULARY_SET_BASE_SELECT,
        orderBy: { createdAt: query.sortOrder },
        skip: query.skip,
        take: query.limit,
      }),
      this.prismaService.vocabularySet.count({ where }),
    ]);

    return {
      data: sets.map(
        (s) =>
          new VocabularySetBaseDto({
            ...s,
            totalVocabularies: s._count.vocabularies,
          }),
      ),
      meta: new PaginationMetaDto(total, query.page, query.limit),
    };
  }

  async getVocabularySetById(id: number): Promise<VocabularySetDetailDto> {
    const set = await this.prismaService.vocabularySet.findUnique({
      where: { id },
      select: {
        ...VOCABULARY_SET_BASE_SELECT,
        vocabularies: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            word: true,
            meaning: true,
            partOfSpeech: true,
            pronunciation: true,
            exampleSentence: true,
            meaningExample: true,
            difficulty: true,
            createdAt: true,
          },
        },
      },
    });

    if (!set) throw new NotFoundException(`Không tìm thấy bộ từ vựng #${id}`);

    return new VocabularySetDetailDto({
      ...set,
      totalVocabularies: set._count.vocabularies,
      vocabularies: set.vocabularies.map((v) => ({
        ...v,
        partOfSpeech: v.partOfSpeech ?? undefined,
        pronunciation: v.pronunciation ?? undefined,
      })),
    });
  }

  async updateVocabularySet(
    userId: number,
    setId: number,
    data: UpdateVocabularySetDto,
  ): Promise<VocabularySetBaseDto> {
    const { name, description, vocabularies } = data;

    const existing = await this.prismaService.vocabularySet.findUnique({
      where: { id: setId },
      select: {
        ownerId: true,
        vocabularies: { select: { id: true } },
      },
    });

    if (!existing)
      throw new NotFoundException(`Không tìm thấy bộ từ vựng #${setId}`);
    if (existing.ownerId !== userId)
      throw new ForbiddenException('Bạn không có quyền chỉnh sửa bộ từ này');

    const existingVocabIds = existing.vocabularies.map((v) => v.id);
    const incomingIds = new Set(
      vocabularies.filter((v) => v.id != null).map((v) => v.id as number),
    );
    const toRemoveIds = existingVocabIds.filter((id) => !incomingIds.has(id));

    const set = await this.prismaService.$transaction(async (tx) => {
      // 1. Update set metadata
      const updatedSet = await tx.vocabularySet.update({
        where: { id: setId },
        data: { name, description },
        select: VOCABULARY_SET_BASE_SELECT,
      });

      // 2. Update existing vocabulary records in-place (preserves FK to progress)
      await Promise.all(
        vocabularies
          .filter((v) => v.id != null)
          .map((v) =>
            tx.vocabulary.update({
              where: { id: v.id },
              data: {
                word: v.word,
                meaning: v.meaning,
                partOfSpeech: v.partOfSpeech,
                pronunciation: v.pronunciation,
                exampleSentence: v.exampleSentence,
                meaningExample: v.meaningExample,
                difficulty: v.difficulty,
              },
            }),
          ),
      );

      // 3. Create new vocabulary records (no id = brand-new word)
      const newVocabs = vocabularies.filter((v) => v.id == null);
      if (newVocabs.length > 0) {
        const created = await tx.vocabulary.createManyAndReturn({
          data: newVocabs.map((v) => ({
            setId,
            word: v.word,
            meaning: v.meaning,
            partOfSpeech: v.partOfSpeech,
            pronunciation: v.pronunciation,
            exampleSentence: v.exampleSentence,
            meaningExample: v.meaningExample,
            difficulty: v.difficulty,
          })),
          select: { id: true, difficulty: true },
        });

        await tx.userVocabularyProgress.createMany({
          data: created.map((v) => ({
            userId,
            vocabularyId: v.id,
            ...this.buildDefaultProgress(v.difficulty),
          })),
          skipDuplicates: true,
        });
      }

      // 4. Delete removed vocabulary records (CASCADE removes their progress)
      if (toRemoveIds.length > 0) {
        await tx.vocabulary.deleteMany({ where: { id: { in: toRemoveIds } } });
      }

      return updatedSet;
    });

    return new VocabularySetBaseDto({
      ...set,
      totalVocabularies: set._count.vocabularies,
    });
  }

  async deleteVocabularySet(userId: number, setId: number): Promise<void> {
    const existing = await this.prismaService.vocabularySet.findUnique({
      where: { id: setId },
      select: { ownerId: true },
    });

    if (!existing) throw new NotFoundException('Không tìm thấy bộ từ vựng');
    if (existing.ownerId !== userId)
      throw new ForbiddenException('Bạn không có quyền xóa bộ từ này');

    await this.prismaService.vocabularySet.delete({ where: { id: setId } });
  }

  async getVocabularySetStats(): Promise<VocabularySetStatsDto> {
    const [total, system, publicCount] = await this.prismaService.$transaction([
      this.prismaService.vocabularySet.count(),
      this.prismaService.vocabularySet.count({
        where: { source: VocabularySetSource.SYSTEM },
      }),
      this.prismaService.vocabularySet.count({
        where: { visibility: VocabularySetVisibility.PUBLIC },
      }),
    ]);

    return new VocabularySetStatsDto({
      total,
      system,
      user: total - system,
      public: publicCount,
      private: total - publicCount,
    });
  }
}
