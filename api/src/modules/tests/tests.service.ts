import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PaginationMetaDto } from '../../common/dtos/pagination-meta.dto.js';
import { PaginatedResponseDto } from '../../common/dtos/paginated-response.dto.js';
import { CreateTestDto } from './dto/create-test.dto.js';
import {
  UpdateTestDto,
  UpdateTestPartDto,
  UpdateQuestionGroupDto,
  UpdateGroupMediaDto,
  UpdateQuestionDto,
  UpdateSwQuestionDto,
} from './dto/update-test.dto.js';
import {
  PracticeTestDto,
  TestBaseDto,
  TestDetailDto,
} from './dto/test-response.dto.js';
import { GetTestsQueryParam } from './dto/test-request.dto.js';

// Derive transaction client type từ PrismaService — không phụ thuộc path generated
type TransactionClient = Parameters<
  Parameters<PrismaService['$transaction']>[0]
>[0];

@Injectable()
export class TestsService {
  private readonly TEST_BASE_SELECT = {
    id: true,
    title: true,
    source: true,
    slug: true,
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

  private buildPracticeInclude(parts?: number[]) {
    return {
      parts: {
        ...(parts?.length ? { where: { partNumber: { in: parts } } } : {}),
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
  }

  private generateSlug(title: string): string {
    return (
      title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-') || 'test'
    );
  }

  private async createUniqueSlug(
    baseSlug: string,
    excludeId?: number,
  ): Promise<string> {
    const base = baseSlug.trim() || 'test';
    const excludeFilter =
      excludeId !== undefined ? { id: { not: excludeId } } : {};

    const taken = await this.prisma.test.findFirst({
      where: { slug: base, ...excludeFilter },
      select: { id: true },
    });
    if (!taken) return base;

    for (let i = 0; i < 10; i++) {
      const candidate = `${base}-${Math.random().toString(36).slice(2, 8)}`;
      const exists = await this.prisma.test.findFirst({
        where: { slug: candidate, ...excludeFilter },
        select: { id: true },
      });
      if (!exists) return candidate;
    }

    throw new ConflictException('Không thể tạo slug duy nhất cho bài test');
  }

  async createTest(dto: CreateTestDto): Promise<TestBaseDto> {
    const slug = await this.createUniqueSlug(
      dto.slug?.trim() || this.generateSlug(dto.title),
    );

    const totalQuestions = dto.parts.reduce(
      (sum, p) =>
        sum +
        p.groups.reduce(
          (gs, g) =>
            gs + (g.questions?.length ?? 0) + (g.swQuestions?.length ?? 0),
          0,
        ),
      0,
    );

    const test = await this.prisma.$transaction(async (tx) => {
      const created = await tx.test.create({
        data: {
          title: dto.title,
          source: dto.source,
          slug,
          skill: dto.skill,
          description: dto.description,
          isPublished: dto.isPublished ?? false,
        },
      });

      for (const partDto of dto.parts) {
        const part = await tx.testPart.create({
          data: {
            testId: created.id,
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
              data: groupDto.media.map((m) => ({
                groupId: group.id,
                mediaType: m.mediaType,
                url: m.url,
                content: m.content,
                title: m.title,
                ordering: m.ordering,
              })),
            });
          }

          if (groupDto.questions?.length) {
            await tx.question.createMany({
              data: groupDto.questions.map((q) => ({
                groupId: group.id,
                ordering: q.ordering,
                questionText: q.questionText,
                optionA: q.optionA,
                optionB: q.optionB,
                optionC: q.optionC,
                optionD: q.optionD,
                correctAnswer: q.correctAnswer,
                explanation: q.explanation,
                questionTranslation: q.questionTranslation,
              })),
            });
          }

          if (groupDto.swQuestions?.length) {
            await tx.swQuestion.createMany({
              data: groupDto.swQuestions.map((sw) => ({
                groupId: group.id,
                ordering: sw.ordering,
                questionText: sw.questionText,
                audioUrl: sw.audioUrl,
                responseType: sw.responseType,
                sampleAnswerText: sw.sampleAnswer,
              })),
            });
          }
        }
      }

      return created;
    });

    return new TestBaseDto({
      ...test,
      totalParts: dto.parts.length,
      totalQuestions,
    });
  }

  async updateTestById(id: number, dto: UpdateTestDto): Promise<TestDetailDto> {
    const existing = await this.prisma.test.findUnique({
      where: { id },
      select: { id: true, slug: true },
    });
    if (!existing) throw new NotFoundException(`Không tìm thấy test id=${id}`);

    // Chỉ tạo slug mới khi client truyền tường minh và khác slug hiện tại
    const newSlug = await this.createUniqueSlug(
      dto.slug?.trim() || this.generateSlug(dto.title!),
    );

    await this.prisma.$transaction(async (tx) => {
      await tx.test.update({
        where: { id },
        data: {
          title: dto.title,
          source: dto.source,
          slug: newSlug,
          skill: dto.skill,
          description: dto.description,
          isPublished: dto.isPublished,
        },
      });

      if (dto.parts !== undefined) {
        await TestsService.syncParts(tx, id, dto.parts);
      }
    });

    const raw = await this.prisma.test.findUniqueOrThrow({
      where: { id },
      include: this.TEST_FULL_INCLUDE,
    });

    // TestDetailDto constructor tự tính totalParts và totalQuestions từ parts
    return new TestDetailDto({ ...raw, totalParts: 0, totalQuestions: 0 });
  }

  private static async syncParts(
    tx: TransactionClient,
    testId: number,
    parts: UpdateTestPartDto[],
  ): Promise<void> {
    const keepIds = parts.flatMap((p) => (p.id ? [p.id] : []));
    await tx.testPart.deleteMany({ where: { testId, id: { notIn: keepIds } } });

    for (const p of parts) {
      const data = {
        partNumber: p.partNumber!,
        skill: p.skill!,
        title: p.title,
        instructions: p.instructions,
        instructionAudioUrl: p.instructionAudioUrl,
        ordering: p.ordering!,
      };

      const partId = p.id
        ? (
            await tx.testPart.update({
              where: { id: p.id },
              data,
              select: { id: true },
            })
          ).id
        : (
            await tx.testPart.create({
              data: { testId, ...data },
              select: { id: true },
            })
          ).id;

      await TestsService.syncGroups(tx, partId, p.groups ?? []);
    }
  }

  private static async syncGroups(
    tx: TransactionClient,
    partId: number,
    groups: UpdateQuestionGroupDto[],
  ): Promise<void> {
    const keepIds = groups.flatMap((g) => (g.id ? [g.id] : []));
    await tx.questionGroup.deleteMany({
      where: { partId, id: { notIn: keepIds } },
    });

    for (const g of groups) {
      const data = {
        ordering: g.ordering!,
        contextNote: g.contextNote,
        transcript: g.transcript,
        translation: g.translation,
      };

      const groupId = g.id
        ? (
            await tx.questionGroup.update({
              where: { id: g.id },
              data,
              select: { id: true },
            })
          ).id
        : (
            await tx.questionGroup.create({
              data: { partId, ...data },
              select: { id: true },
            })
          ).id;

      await TestsService.syncMedia(tx, groupId, g.media ?? []);
      await TestsService.syncQuestions(tx, groupId, g.questions ?? []);
      await TestsService.syncSwQuestions(tx, groupId, g.swQuestions ?? []);
    }
  }

  private static async syncMedia(
    tx: TransactionClient,
    groupId: number,
    items: UpdateGroupMediaDto[],
  ): Promise<void> {
    const keepIds = items.flatMap((m) => (m.id ? [m.id] : []));
    await tx.groupMedia.deleteMany({
      where: { groupId, id: { notIn: keepIds } },
    });

    for (const m of items) {
      const data = {
        mediaType: m.mediaType!,
        url: m.url,
        content: m.content,
        title: m.title,
        ordering: m.ordering!,
      };
      m.id
        ? await tx.groupMedia.update({ where: { id: m.id }, data })
        : await tx.groupMedia.create({ data: { groupId, ...data } });
    }
  }

  private static async syncQuestions(
    tx: TransactionClient,
    groupId: number,
    items: UpdateQuestionDto[],
  ): Promise<void> {
    const keepIds = items.flatMap((q) => (q.id ? [q.id] : []));
    await tx.question.deleteMany({
      where: { groupId, id: { notIn: keepIds } },
    });

    for (const q of items) {
      const data = {
        ordering: q.ordering!,
        questionText: q.questionText,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        questionTranslation: q.questionTranslation,
      };
      q.id
        ? await tx.question.update({ where: { id: q.id }, data })
        : await tx.question.create({ data: { groupId, ...data } });
    }
  }

  private static async syncSwQuestions(
    tx: TransactionClient,
    groupId: number,
    items: UpdateSwQuestionDto[],
  ): Promise<void> {
    const keepIds = items.flatMap((sw) => (sw.id ? [sw.id] : []));
    await tx.swQuestion.deleteMany({
      where: { groupId, id: { notIn: keepIds } },
    });

    for (const sw of items) {
      const data = {
        ordering: sw.ordering!,
        questionText: sw.questionText,
        audioUrl: sw.audioUrl,
        responseType: sw.responseType!,
        sampleAnswerText: sw.sampleAnswer,
      };
      sw.id
        ? await tx.swQuestion.update({ where: { id: sw.id }, data })
        : await tx.swQuestion.create({ data: { groupId, ...data } });
    }
  }

  async getTests(
    query: GetTestsQueryParam,
  ): Promise<PaginatedResponseDto<TestBaseDto>> {
    const where = {
      ...(query.search && {
        title: { contains: query.search, mode: 'insensitive' as const },
      }),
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

    const parts = await this.prisma.testPart.findMany({
      where: { testId: { in: raws.map((t) => t.id) } },
      select: {
        testId: true,
        groups: {
          select: {
            _count: { select: { questions: true, swQuestions: true } },
          },
        },
      },
    });

    const questionsByTest = new Map<number, number>();
    for (const part of parts) {
      const count = part.groups.reduce(
        (s, g) => s + g._count.questions + g._count.swQuestions,
        0,
      );
      questionsByTest.set(
        part.testId,
        (questionsByTest.get(part.testId) ?? 0) + count,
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
    return new TestDetailDto({ ...raw, totalParts: 0, totalQuestions: 0 });
  }

  async getTestById(id: number): Promise<TestDetailDto> {
    const raw = await this.prisma.test.findUnique({
      where: { id },
      include: this.TEST_FULL_INCLUDE,
    });
    if (!raw) throw new NotFoundException(`Không tìm thấy test id=${id}`);
    return new TestDetailDto({ ...raw, totalParts: 0, totalQuestions: 0 });
  }

  async getPracticeTest(
    slug: string,
    parts?: number[],
  ): Promise<PracticeTestDto> {
    const raw = await this.prisma.test.findUnique({
      where: { slug },
      include: this.buildPracticeInclude(parts),
    });
    if (!raw) throw new NotFoundException(`Không tìm thấy test "${slug}"`);
    return new PracticeTestDto({ ...raw, totalParts: 0, totalQuestions: 0 });
  }
}
