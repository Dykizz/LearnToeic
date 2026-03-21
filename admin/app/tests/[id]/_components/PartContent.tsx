"use client";

import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SKILL_ICON_MAP, SKILL_LABELS } from "@/constants/test";
import { ITestPart } from "@/types/test";
import { GraduationCap, HelpCircle, LayoutList } from "lucide-react";
import { GroupBlock } from "./GroupBlock";

export function PartContent({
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
      <Card className="py-4">
        <CardHeader className="py-0 gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-foreground">
              Part {part.partNumber}
            </h2>
            {part.title && (
              <span className="text-sm text-muted-foreground">
                - {part.title}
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
            <div className="rounded-md border border-border bg-muted/60 px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap wrap-break-word text-foreground">
              {part.instructions}
            </div>
          )}

          {part.instructionAudioUrl && (
            <div className="rounded-lg border border-border bg-muted/40 p-3 flex items-center gap-3">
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
