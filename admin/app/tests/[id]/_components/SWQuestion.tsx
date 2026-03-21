"use client";

import { Badge } from "@/components/ui/badge";
import { SKILL_LABELS } from "@/constants/test";
import { ISwQuestion, ResponseType } from "@/types/test";

export function SWQuestion({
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
