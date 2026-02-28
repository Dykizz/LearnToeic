import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PaginationMetaDto } from '../../common/dtos/pagination-meta.dto.js';
import { PaginatedResponseDto } from '../../common/dtos/paginated-response.dto.js';
import { PaginationQueryDto } from '../../common/dtos/pagination-query.dto.js';
import { CreateVocabularySetDto } from './dto/create-vocabulary-set.dto.js';
import {
  VocabularySetBaseDto,
  VocabularySetDetailDto,
} from './dto/vocabulary-response.dto.js';

const VOCABULARY_SET_BASE_SELECT = {
  id: true,
  name: true,
  description: true,
  language: true,
  isPublic: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { vocabularies: true } },
} as const;

@Injectable()
export class VocabulariesService {
  constructor(private prismaService: PrismaService) {}

  async createVocabularySet(
    userId: number,
    data: CreateVocabularySetDto,
  ): Promise<VocabularySetBaseDto> {
    const { name, description, language, isPublic, vocabularies } = data;
    const set = await this.prismaService.vocabularySet.create({
      data: {
        name,
        description,
        language,
        isPublic,
        owner: { connect: { id: userId } },
        vocabularies: {
          create: vocabularies.map((v) => ({
            vocabulary: {
              create: {
                word: v.word,
                meaning: v.meaning,
                partOfSpeech: v.partOfSpeech,
                pronunciation: v.pronunciation,
                exampleSentence: v.exampleSentence,
                meaningExample: v.meaningExample,
                difficulty: v.difficulty,
              },
            },
          })),
        },
      },
      select: VOCABULARY_SET_BASE_SELECT,
    });

    return { ...set, totalVocabularies: set._count.vocabularies };
  }

  async getPublicVocabularySets(
    query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<VocabularySetBaseDto>> {
    const where = {
      isPublic: true,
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
      data: sets.map((s) => ({
        ...s,
        totalVocabularies: s._count.vocabularies,
      })),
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
      data: sets.map((s) => ({
        ...s,
        totalVocabularies: s._count.vocabularies,
      })),
      meta: new PaginationMetaDto(total, query.page, query.limit),
    };
  }

  async getVocabularySetById(id: number): Promise<VocabularySetDetailDto> {
    const set = await this.prismaService.vocabularySet.findUnique({
      where: { id },
      select: {
        ...VOCABULARY_SET_BASE_SELECT,
        vocabularies: {
          orderBy: { addedAt: 'asc' },
          select: {
            vocabulary: {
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
        },
      },
    });

    if (!set) throw new NotFoundException(`Vocabulary set #${id} not found`);

    return {
      ...set,
      totalVocabularies: set._count.vocabularies,
      vocabularies: set.vocabularies.map((sv) => sv.vocabulary),
    };
  }

  async getSavedVocabularySets(
    userId: number,
    query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<VocabularySetBaseDto>> {
    const where = {
      savedBy: { some: { userId } },
      ownerId: { not: userId },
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
      data: sets.map((s) => ({
        ...s,
        totalVocabularies: s._count.vocabularies,
      })),
      meta: new PaginationMetaDto(total, query.page, query.limit),
    };
  }
}
