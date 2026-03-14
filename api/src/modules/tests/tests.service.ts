import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PaginationMetaDto } from '../../common/dtos/pagination-meta.dto.js';
import { PaginatedResponseDto } from '../../common/dtos/paginated-response.dto.js';
import { CreateTestDto } from './dto/create-test.dto.js';
import { TestBaseDto, TestDetailDto } from './dto/test-response.dto.js';
import { GetTestsQueryParam } from './dto/test-request.dto.js';

@Injectable()
export class TestsService {
  private readonly TEST_BASE_SELECT = {
    id: true,
    title: true,
    source: true,
    slug: true,
    type: true,
    skill: true,
    description: true,
    isPublished: true,
    createdAt: true,
    _count: { select: { parts: true } },
  } as const;

  private readonly TEST_FULL_INCLUDE = {
    parts: {
      orderBy: { ordering: 'asc' as const },
      include: {
        groups: {
          orderBy: { ordering: 'asc' as const },
          include: {
            media: { orderBy: { ordering: 'asc' as const } },
            questions: { orderBy: { ordering: 'asc' as const } },
            swQuestions: { orderBy: { ordering: 'asc' as const } },
          },
        },
      },
    },
  };

  constructor(private readonly prisma: PrismaService) {}

  private countTotalQuestionsFromDto(dto: CreateTestDto): number {
    return dto.parts.reduce(
      (testTotal, part) =>
        testTotal +
        part.groups.reduce(
          (partTotal, group) =>
            partTotal +
            (group.questions?.length ?? 0) +
            (group.swQuestions?.length ?? 0),
          0,
        ),
      0,
    );
  }

  private countTotalQuestionsFromParts(
    parts: Array<{
      groups: Array<{
        questions: unknown[];
        swQuestions: unknown[];
      }>;
    }>,
  ): number {
    return parts.reduce(
      (testTotal, part) =>
        testTotal +
        part.groups.reduce(
          (partTotal, group) =>
            partTotal + group.questions.length + group.swQuestions.length,
          0,
        ),
      0,
    );
  }

  private generateSlug(title: string): string {
    const normalized = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');

    return normalized || 'test';
  }

  private async createUniqueSlug(baseSlug: string): Promise<string> {
    const normalizedBase = baseSlug.trim() || 'test';

    const found = await this.prisma.test.findUnique({
      where: { slug: normalizedBase },
      select: { id: true },
    });
    if (!found) {
      return normalizedBase;
    }

    for (let i = 0; i < 10; i += 1) {
      const suffix = Math.random().toString(36).slice(2, 8);
      const candidate = `${normalizedBase}-${suffix}`;
      const existed = await this.prisma.test.findUnique({
        where: { slug: candidate },
        select: { id: true },
      });

      if (!existed) {
        return candidate;
      }
    }

    throw new ConflictException('Không thể tạo slug duy nhất cho bài test');
  }

  async createTest(dto: CreateTestDto): Promise<TestBaseDto> {
    const baseSlug = dto.slug?.trim() || this.generateSlug(dto.title);
    const slug = await this.createUniqueSlug(baseSlug);
    const totalQuestions = this.countTotalQuestionsFromDto(dto);

    const test = await this.prisma.$transaction(async (tx) => {
      const test = await tx.test.create({
        data: {
          title: dto.title,
          source: dto.source,
          slug,
          type: dto.type,
          skill: dto.skill,
          description: dto.description,
          isPublished: dto.isPublished ?? false,
        },
      });

      for (const partDto of dto.parts) {
        const part = await tx.testPart.create({
          data: {
            testId: test.id,
            partNumber: partDto.partNumber,
            skill: partDto.skill,
            title: partDto.title,
            instructions: partDto.instructions,
            instructionAudioUrl: partDto.instructionAudioUrl,
            ordering: partDto.ordering,
          },
        });

        for (const groupDto of partDto.groups) {
          const group = await tx.questionGroup.create({
            data: {
              partId: part.id,
              ordering: groupDto.ordering,
              contextNote: groupDto.contextNote,
              transcript: groupDto.transcript,
              translation: groupDto.translation,
            },
          });

          if (groupDto.media?.length) {
            await tx.groupMedia.createMany({
              data: groupDto.media.map((media) => ({
                groupId: group.id,
                mediaType: media.mediaType,
                url: media.url,
                content: media.content,
                title: media.title,
                ordering: media.ordering,
              })),
            });
          }

          if (groupDto.questions?.length) {
            await tx.question.createMany({
              data: groupDto.questions.map((question) => ({
                groupId: group.id,
                ordering: question.ordering,
                questionText: question.questionText,
                optionA: question.optionA,
                optionB: question.optionB,
                optionC: question.optionC,
                optionD: question.optionD,
                correctAnswer: question.correctAnswer,
                explanation: question.explanation,
                questionTranslation: question.questionTranslation,
              })),
            });
          }

          if (groupDto.swQuestions?.length) {
            await tx.swQuestion.createMany({
              data: groupDto.swQuestions.map((swQuestion) => ({
                groupId: group.id,
                ordering: swQuestion.ordering,
                questionText: swQuestion.questionText,
                audioUrl: swQuestion.audioUrl,
                responseType: swQuestion.responseType,
                sampleAnswerText: swQuestion.sampleAnswer,
              })),
            });
          }
        }
      }

      return test;
    });

    return new TestBaseDto({
      ...test,
      totalParts: dto.parts.length,
      totalQuestions,
    });
  }

  async getTests(
    query: GetTestsQueryParam,
  ): Promise<PaginatedResponseDto<TestBaseDto>> {
    const where = {
      ...(query.search && {
        title: { contains: query.search, mode: 'insensitive' as const },
      }),
      ...(query.type && { type: query.type }),
      ...(query.skill && { skill: query.skill }),
      ...(query.isPublished !== undefined && {
        isPublished: query.isPublished,
      }),
    };

    const [raws, total] = await this.prisma.$transaction([
      this.prisma.test.findMany({
        where,
        select: this.TEST_BASE_SELECT,
        orderBy: { createdAt: query.sortOrder },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.test.count({ where }),
    ]);

    if (raws.length === 0) {
      return {
        data: [],
        meta: new PaginationMetaDto(total, query.page, query.limit),
      };
    }

    const testIds = raws.map((t) => t.id);
    const parts = await this.prisma.testPart.findMany({
      where: { testId: { in: testIds } },
      select: {
        testId: true,
        groups: {
          select: {
            _count: {
              select: {
                questions: true,
                swQuestions: true,
              },
            },
          },
        },
      },
    });

    const questionsByTest = new Map<number, number>();
    for (const part of parts) {
      const partQuestionCount = part.groups.reduce(
        (totalCount, group) =>
          totalCount + group._count.questions + group._count.swQuestions,
        0,
      );

      questionsByTest.set(
        part.testId,
        (questionsByTest.get(part.testId) ?? 0) + partQuestionCount,
      );
    }

    return {
      data: raws.map(
        (raw) =>
          new TestBaseDto({
            ...raw,
            totalParts: raw._count.parts,
            totalQuestions: questionsByTest.get(raw.id) ?? 0,
          }),
      ),
      meta: new PaginationMetaDto(total, query.page, query.limit),
    };
  }

  async getTestBySlug(slug: string): Promise<TestDetailDto> {
    const raw = await this.prisma.test.findUnique({
      where: { slug },
      include: this.TEST_FULL_INCLUDE,
    });

    if (!raw) throw new NotFoundException(`Không tìm thấy test "${slug}"`);

    return new TestDetailDto({
      ...raw,
      totalParts: raw.parts.length,
      totalQuestions: this.countTotalQuestionsFromParts(raw.parts),
    });
  }
}
