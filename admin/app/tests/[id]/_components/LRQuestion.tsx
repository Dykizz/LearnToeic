"use client";

import { OPTION_LABELS } from "@/constants/test";
import { cn } from "@/lib/utils";
import { IQuestion } from "@/types/test";

export function LRQuestion({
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
        {q.questionText && (
          <p className="text-sm font-medium text-foreground leading-snug">
            {q.questionText}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
        {OPTION_LABELS.map((label) => {
          const text = q[`option${label}` as keyof IQuestion] as
            | string
            | null
            | undefined;

          const isCorrect = q.correctAnswer === label;
          return (
            <div
              key={label}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm border transition-colors",
                isCorrect
                  ? "border-success/60 bg-success/10 text-success"
                  : "border-border bg-background text-foreground",
              )}
            >
              <span
                className={cn(
                  "font-bold w-4 shrink-0",
                  isCorrect ? "text-success" : "text-muted-foreground",
                )}
              >
                {label}.
              </span>
              <span className="leading-snug">{text}</span>
            </div>
          );
        })}
      </div>

      {q.explanation && (
        <div className="pl-8">
          <div className="rounded-md border border-border bg-muted/40 px-3 py-2.5 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Giải thích
            </p>
            <div
              className="text-sm leading-relaxed text-foreground wrap-break-word "
              dangerouslySetInnerHTML={{ __html: q.explanation }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
