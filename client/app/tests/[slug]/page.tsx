"use client";

import { useParams } from "next/navigation";
import { useTestDetail } from "@/services/test";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import {
  BookOpen,
  CheckCircle2,
  FileText,
  GraduationCap,
  Headphones,
  HelpCircle,
  ImageIcon,
  Info,
  Languages,
  LayoutList,
  Mic2,
  PenLine,
  ScrollText,
  Volume2,
} from "lucide-react";
import {
  IGroupMedia,
  IQuestion,
  IQuestionGroup,
  ISwQuestion,
  ITestPart,
  MediaType,
  PartSkill,
  ResponseType,
  TestSkill,
  TestType,
} from "@/types/test";

// ─── Constants ───────────────────────────────────────────────────────────────

const SKILL_LABELS: Record<PartSkill, string> = {
  [PartSkill.LISTENING]: "Listening",
  [PartSkill.READING]: "Reading",
  [PartSkill.SPEAKING]: "Speaking",
  [PartSkill.WRITING]: "Writing",
};

const TEST_SKILL_LABELS: Record<TestSkill, string> = {
  [TestSkill.LR]: "Listening & Reading",
  [TestSkill.SW]: "Speaking & Writing",
  [TestSkill.MIXED]: "Mixed",
};

const TEST_TYPE_LABELS: Record<TestType, string> = {
  [TestType.FULL_TEST]: "Full Test",
  [TestType.PRACTICE]: "Practice",
};

const SKILL_ICON_MAP: Record<PartSkill, React.ElementType> = {
  [PartSkill.LISTENING]: Headphones,
  [PartSkill.READING]: BookOpen,
  [PartSkill.SPEAKING]: Mic2,
  [PartSkill.WRITING]: PenLine,
};

const OPTION_LABELS = ["A", "B", "C", "D"] as const;

// ─── Media block ─────────────────────────────────────────────────────────────

function MediaBlock({ item }: { item: IGroupMedia }) {
  if (item.mediaType === MediaType.AUDIO) {
    return (
      <div className="rounded-lg border border-border bg-muted/40 p-3 flex items-center gap-3">
        <div className="flex-1 min-w-0 space-y-1">
          {item.title && (
            <p className="text-sm font-medium text-foreground">{item.title}</p>
          )}
          {item.url ? (
            <audio controls className="w-full h-9">
              <source src={item.url} />
            </audio>
          ) : (
            <span className="text-xs text-muted-foreground italic">
              Chưa có audio
            </span>
          )}
        </div>
      </div>
    );
  }

  if (item.mediaType === MediaType.IMAGE) {
    return (
      <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-2">
        <div className="flex items-center gap-2">
          {item.title && (
            <span className="text-sm font-medium text-foreground">
              {item.title}
            </span>
          )}
        </div>
        {item.url ? (
          <div className="relative w-full rounded-md overflow-hidden border border-border">
            <Image
              src={item.url}
              alt={item.title ?? "image"}
              width={800}
              height={600}
              className="w-full h-auto"
              style={{ objectFit: "contain" }}
            />
          </div>
        ) : (
          <span className="text-xs text-muted-foreground italic">
            Chưa có ảnh
          </span>
        )}
      </div>
    );
  }

  // PASSAGE
  return (
    <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-2">
      <div className="flex items-center gap-2">
        <FileText className="size-4 text-primary" />
        {item.title && (
          <span className="text-sm font-semibold text-foreground">
            {item.title}
          </span>
        )}
      </div>
      {item.content && (
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
          {item.content}
        </p>
      )}
    </div>
  );
}

// ─── LR question row ─────────────────────────────────────────────────────────

function LRQuestion({
  q,
  globalNumber,
}: {
  q: IQuestion;
  globalNumber: number;
}) {
  return (
    <div className="rounded-md border border-border bg-card p-4 space-y-3">
      <div className="flex items-start gap-2.5">
        <span className="shrink-0 inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
          {globalNumber}
        </span>
        {q.questionText ? (
          <p className="text-sm font-medium text-foreground leading-snug">
            {q.questionText}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground italic">
            (Không có câu hỏi)
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
        {OPTION_LABELS.map((label) => {
          const text = q[`option${label}` as keyof IQuestion] as
            | string
            | null
            | undefined;
          //   if (!text) return null;
          const isCorrect = q.correctAnswer === label;
          return (
            <div
              key={label}
              className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm border transition-colors ${
                isCorrect
                  ? "border-green-500/60 bg-green-500/10 text-green-700 dark:text-green-400"
                  : "border-border bg-background text-foreground"
              }`}
            >
              <span
                className={`font-bold w-4 shrink-0 ${
                  isCorrect
                    ? "text-green-600 dark:text-green-400"
                    : "text-muted-foreground"
                }`}
              >
                {label}.
              </span>
              {isCorrect && (
                <CheckCircle2 className="size-3.5 shrink-0 text-green-600 dark:text-green-400" />
              )}
              <span className="leading-snug">{text}</span>
            </div>
          );
        })}
      </div>

      {q.explanation && (
        <div className="pl-8">
          <div
            className="rounded-md bg-accent/50 border border-border px-3 py-2 text-xs text-foreground"
            dangerouslySetInnerHTML={{ __html: q.explanation }}
          />
        </div>
      )}
    </div>
  );
}

// ─── SW question row ─────────────────────────────────────────────────────────

function SWQuestion({
  q,
  globalNumber,
}: {
  q: ISwQuestion;
  globalNumber: number;
}) {
  return (
    <div className="rounded-md border border-border bg-card p-4 space-y-3">
      <div className="flex items-start gap-2.5">
        <span className="shrink-0 inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
          {globalNumber}
        </span>
        <div className="flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className="text-xs">
              {SKILL_LABELS[q.skill]}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {q.responseType === ResponseType.AUDIO
                ? "Trả lời Audio"
                : "Trả lời Text"}
            </Badge>
          </div>
          {q.questionText && (
            <p className="text-sm text-foreground">{q.questionText}</p>
          )}
        </div>
      </div>

      {q.audioUrl && (
        <div className="pl-8">
          <audio controls className="w-full h-9">
            <source src={q.audioUrl} />
          </audio>
        </div>
      )}

      {q.sampleAnswer && (
        <div className="pl-8 rounded-md bg-accent/50 border border-border px-3 py-2 text-xs text-foreground">
          <span className="font-semibold mr-1">Đáp án mẫu:</span>
          {q.sampleAnswer}
        </div>
      )}
    </div>
  );
}

// ─── Question group accordion item ───────────────────────────────────────────

function GroupBlock({
  group,
  index,
  questionStartIndex,
}: {
  group: IQuestionGroup;
  index: number;
  questionStartIndex: number;
}) {
  const hasLR = group.questions.length > 0;
  const hasSW = group.swQuestions.length > 0;

  return (
    <AccordionItem value={`group-${group.id}`}>
      <AccordionTrigger className="px-5 py-3 hover:no-underline hover:bg-muted/40 transition-colors">
        <div className="flex items-center gap-2.5 flex-wrap min-w-0">
          <span className="font-semibold text-sm text-foreground shrink-0">
            Nhóm {index + 1}
          </span>
          {group.media.length > 0 && (
            <Badge variant="outline" className="text-xs gap-1 shrink-0">
              <LayoutList className="size-3" />
              {group.media.length} media
            </Badge>
          )}
          {hasLR && (
            <Badge variant="outline" className="text-xs gap-1 shrink-0">
              <HelpCircle className="size-3" />
              {group.questions.length} câu
            </Badge>
          )}
          {hasSW && (
            <Badge variant="outline" className="text-xs gap-1 shrink-0">
              <PenLine className="size-3" />
              {group.swQuestions.length} câu SW
            </Badge>
          )}
          {group.contextNote && (
            <span className="text-xs text-muted-foreground italic truncate max-w-45">
              {group.contextNote}
            </span>
          )}
        </div>
      </AccordionTrigger>

      <AccordionContent className="px-5 pb-5 pt-1">
        <div className="space-y-4">
          {/* Media */}
          {group.media.length > 0 && (
            <section className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Media
              </p>
              <div className="space-y-2">
                {[...group.media]
                  .sort((a, b) => a.ordering - b.ordering)
                  .map((m) => (
                    <MediaBlock key={m.id} item={m} />
                  ))}
              </div>
            </section>
          )}

          {/* Transcript & Translation */}
          {(group.transcript || group.translation) && (
            <Accordion
              type="multiple"
              className="rounded-lg border border-border overflow-hidden"
            >
              {group.transcript && (
                <AccordionItem
                  value="transcript"
                  className="border-b last:border-b-0"
                >
                  <AccordionTrigger className="px-4 py-2.5 hover:no-underline hover:bg-muted/40 text-sm font-semibold">
                    <span className="flex items-center gap-2">
                      <ScrollText className="size-4 text-primary" />
                      Transcript
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="px-4 pb-3 pt-0">
                      <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                        {group.transcript}
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
              {group.translation && (
                <AccordionItem
                  value="translation"
                  className="border-b last:border-b-0"
                >
                  <AccordionTrigger className="px-4 py-2.5 hover:no-underline hover:bg-muted/40 text-sm font-semibold">
                    <span className="flex items-center gap-2">
                      <Languages className="size-4 text-primary" />
                      Dịch nghĩa
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="px-4 pb-3 pt-0">
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {group.translation}
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          )}

          {/* Context note */}
          {group.contextNote && (
            <div className="flex gap-2 rounded-md bg-accent/40 border border-border p-3">
              <Info className="size-4 shrink-0 text-muted-foreground mt-0.5" />
              <p className="text-sm text-foreground">{group.contextNote}</p>
            </div>
          )}

          {/* LR Questions */}
          {hasLR && (
            <section className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Câu hỏi
              </p>
              <div className="space-y-2">
                {[...group.questions]
                  .sort((a, b) => a.ordering - b.ordering)
                  .map((q, i) => (
                    <LRQuestion
                      key={q.id}
                      q={q}
                      globalNumber={questionStartIndex + i + 1}
                    />
                  ))}
              </div>
            </section>
          )}

          {/* SW Questions */}
          {hasSW && (
            <section className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Câu hỏi
              </p>
              <div className="space-y-2">
                {[...group.swQuestions]
                  .sort((a, b) => a.ordering - b.ordering)
                  .map((q, i) => (
                    <SWQuestion
                      key={q.id}
                      q={q}
                      globalNumber={questionStartIndex + i + 1}
                    />
                  ))}
              </div>
            </section>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

// ─── Part tab content ─────────────────────────────────────────────────────────

function PartContent({
  part,
  questionStartIndex,
}: {
  part: ITestPart;
  questionStartIndex: number;
}) {
  const SkillIcon = SKILL_ICON_MAP[part.skill];
  const questionCount = part.groups.reduce(
    (s, g) => s + g.questions.length + g.swQuestions.length,
    0,
  );
  const sortedGroups = [...part.groups].sort((a, b) => a.ordering - b.ordering);

  const sortedGroupsWithOffset = sortedGroups.map((g, i) => ({
    group: g,
    offset:
      questionStartIndex +
      sortedGroups
        .slice(0, i)
        .reduce(
          (s, prev) => s + prev.questions.length + prev.swQuestions.length,
          0,
        ),
  }));

  return (
    <div className="space-y-4">
      {/* Part meta */}
      <Card className="py-4">
        <CardHeader className="py-0 gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-foreground">
              Part {part.partNumber}
            </h2>
            {part.title && (
              <span className="text-sm text-muted-foreground">
                — {part.title}
              </span>
            )}
            <div className="ml-auto flex flex-wrap gap-1.5">
              <Badge variant="secondary" className="gap-1 text-xs">
                <SkillIcon className="size-3" />
                {SKILL_LABELS[part.skill]}
              </Badge>
              <Badge variant="outline" className="gap-1 text-xs">
                <HelpCircle className="size-3" />
                {questionCount} câu
              </Badge>
              <Badge variant="outline" className="gap-1 text-xs">
                <LayoutList className="size-3" />
                {part.groups.length} nhóm
              </Badge>
            </div>
          </div>

          {part.instructions && (
            <div className="rounded-md bg-muted/60 border border-border px-4 py-2.5 text-sm text-muted-foreground">
              {part.instructions}
            </div>
          )}

          {part.instructionAudioUrl && (
            <div className="rounded-lg border border-border bg-muted/40 p-3 flex items-center gap-3">
              <Volume2 className="size-4 text-primary shrink-0" />
              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Audio chỉ dẫn
                </p>
                <audio controls className="w-full h-9">
                  <source src={part.instructionAudioUrl} />
                </audio>
              </div>
            </div>
          )}
        </CardHeader>
      </Card>

      {/* Groups */}
      {sortedGroups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-14 text-muted-foreground">
          <GraduationCap className="size-10 opacity-25" />
          <p className="text-sm">Chưa có nhóm câu hỏi nào trong part này</p>
        </div>
      ) : (
        <Card className="py-0 overflow-hidden">
          <CardContent className="p-0">
            <Accordion type="multiple">
              {sortedGroupsWithOffset.map(({ group: g, offset }, i) => (
                <GroupBlock
                  key={g.id}
                  group={g}
                  index={i}
                  questionStartIndex={offset}
                />
              ))}
            </Accordion>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function TestDetailSkeleton() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 space-y-6">
      <Skeleton className="h-8 w-2/3" />
      <div className="flex gap-2">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-6 w-16" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-20 rounded-md" />
        ))}
      </div>
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TestDetailPage() {
  const params = useParams<{ slug: string }>();
  const { data: test, isLoading, isError } = useTestDetail(params.slug);

  if (isLoading) return <TestDetailSkeleton />;

  if (isError || !test) {
    return (
      <div className="container mx-auto px-4 py-20 flex flex-col items-center gap-3 text-center">
        <HelpCircle className="size-12 text-muted-foreground opacity-40" />
        <p className="text-lg font-semibold text-foreground">
          Không tìm thấy bài test
        </p>
        <p className="text-sm text-muted-foreground">
          Slug{" "}
          <code className="bg-muted px-1.5 py-0.5 rounded text-foreground">
            {params.slug}
          </code>{" "}
          không tồn tại hoặc đã bị xoá.
        </p>
      </div>
    );
  }

  const sortedParts = [...test.parts].sort((a, b) => a.ordering - b.ordering);

  const partsWithOffset = sortedParts.map((part, i) => ({
    part,
    offset: sortedParts
      .slice(0, i)
      .reduce(
        (s, prev) =>
          s +
          prev.groups.reduce(
            (gs, g) => gs + g.questions.length + g.swQuestions.length,
            0,
          ),
        0,
      ),
  }));

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 space-y-6">
      {/* ── Header ── */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-start gap-3">
          <h1 className="flex-1 text-2xl font-bold text-foreground leading-snug">
            {test.title}
          </h1>
          <Badge
            variant={test.isPublished ? "default" : "secondary"}
            className="mt-1 shrink-0"
          >
            {test.isPublished ? "Đã xuất bản" : "Nháp"}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="gap-1 text-xs">
            <FileText className="size-3" />
            {TEST_TYPE_LABELS[test.type]}
          </Badge>
          <Badge variant="outline" className="gap-1 text-xs">
            <BookOpen className="size-3" />
            {TEST_SKILL_LABELS[test.skill]}
          </Badge>
          {test.source && (
            <Badge variant="secondary" className="text-xs">
              Nguồn: {test.source}
            </Badge>
          )}
        </div>

        {test.description && (
          <p className="text-sm text-muted-foreground">{test.description}</p>
        )}
      </div>

      <Separator />

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Số phần",
            value: String(test.totalParts),
            Icon: LayoutList,
          },
          {
            label: "Tổng câu hỏi",
            value: String(test.totalQuestions),
            Icon: HelpCircle,
          },
          {
            label: "Kỹ năng",
            value: TEST_SKILL_LABELS[test.skill],
            Icon: GraduationCap,
          },
          {
            label: "Loại đề",
            value: TEST_TYPE_LABELS[test.type],
            Icon: FileText,
          },
        ].map(({ label, value, Icon }) => (
          <Card key={label} className="py-0">
            <CardContent className="flex items-center gap-3 px-4 py-4">
              <span className="shrink-0 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground truncate">
                  {label}
                </p>
                <p className="text-sm font-semibold text-foreground truncate">
                  {value}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Parts Tabs ── */}
      {sortedParts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
          <GraduationCap className="size-12 opacity-25" />
          <p className="text-sm">Bài test này chưa có part nào.</p>
        </div>
      ) : (
        <Tabs defaultValue={`part-${sortedParts[0].id}`} className="space-y-4">
          {/* Tab bar */}
          <div className="overflow-x-auto pb-1">
            <TabsList className="h-auto gap-1 p-1 flex-nowrap w-max">
              {sortedParts.map((part) => {
                const Icon = SKILL_ICON_MAP[part.skill];
                return (
                  <TabsTrigger
                    key={part.id}
                    value={`part-${part.id}`}
                    className="gap-1.5 text-sm shrink-0"
                  >
                    <Icon className="size-3.5" />
                    Part {part.partNumber}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          {/* Tab panels */}
          {partsWithOffset.map(({ part, offset }) => (
            <TabsContent
              key={part.id}
              value={`part-${part.id}`}
              className="mt-0 outline-none"
            >
              <PartContent part={part} questionStartIndex={offset} />
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
