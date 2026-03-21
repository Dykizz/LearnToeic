"use client";

import { useParams } from "next/navigation";
import { useTestDetailById } from "@/services/test";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  BookOpen,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutList,
} from "lucide-react";
import { SKILL_ICON_MAP, TEST_SKILL_LABELS } from "@/constants/test";
import { PartContent } from "./_components/PartContent";
import { TestDetailSkeleton } from "./_components/TestDetailSkeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function TestDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    data: test,
    isLoading,
    isError,
  } = useTestDetailById(Number(params.id));

  if (isLoading) return <TestDetailSkeleton />;

  if (isError || !test) {
    return (
      <div className="px-4 py-20 flex flex-col items-center gap-3 text-center">
        <HelpCircle className="size-12 text-muted-foreground opacity-40" />
        <p className="text-lg font-semibold text-foreground">
          Không tìm thấy bài test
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
    <div className="px-4 pb-8 space-y-6">
      <div className="flex justify-end">
        <Button>
          <Link href={`/tests/${test.id}/edit`}> Chỉnh sửa</Link>
        </Button>
      </div>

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
            label: "Nguồn",
            value: test.source ?? "Không có",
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
