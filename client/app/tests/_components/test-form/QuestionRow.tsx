/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import type { CreateTestFormValues } from "@/schemas/test";
import { Label } from "@/components/ui/label";
import { useTestFormStore } from "@/stores/test-form-store";

interface QuestionRowProps {
  rowId: string;
  baseName: string;
  index: number;
  questionNumber: number;
  onRemove: () => void;
  optionLabels: readonly string[];
  showQuestionTranslation: boolean;
  showExplanation: boolean;
}

export function QuestionRow({
  rowId,
  baseName,
  index,
  questionNumber,
  onRemove,
  optionLabels,
  showQuestionTranslation,
  showExplanation,
}: QuestionRowProps) {
  const {
    register,
    setValue,
    control: ctx,
  } = useFormContext<CreateTestFormValues>();
  const open = useTestFormStore((state) => state.openQuestions[rowId] ?? true);
  const toggleQuestion = useTestFormStore((state) => state.toggleQuestion);
  const correctAnswer = useWatch({
    control: ctx,
    name: `${baseName}.${index}.correctAnswer` as any,
  });

  return (
    <div className="rounded-lg border bg-card">
      <div className="flex items-center gap-2 px-3 py-2">
        <Badge
          variant="secondary"
          className="shrink-0 w-7 h-6 justify-center p-0 text-xs"
        >
          {questionNumber}
        </Badge>
        <Input
          className="flex-1 h-8 text-sm"
          placeholder="Nội dung câu hỏi…"
          {...register(`${baseName}.${index}.questionText` as any)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          onClick={() => toggleQuestion(rowId)}
        >
          {open ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0 text-destructive"
          onClick={onRemove}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {open && (
        <div className="px-3 pb-3 space-y-2 border-t pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {optionLabels.map((opt) => (
              <div key={opt} className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant={correctAnswer === opt ? "default" : "outline"}
                  onClick={() =>
                    setValue(`${baseName}.${index}.correctAnswer` as any, opt)
                  }
                  className="text-xs font-semibold size-6 flex items-center justify-center rounded shrink-0 transition-colors cursor-pointer"
                >
                  {opt}
                </Button>
                <Input
                  className="h-8 text-sm"
                  placeholder={`Phương án ${opt}`}
                  {...register(`${baseName}.${index}.option${opt}` as any)}
                />
              </div>
            ))}
          </div>

          {showQuestionTranslation && (
            <div className="flex flex-col gap-1">
              <Label className="text-xs font-medium text-muted-foreground">
                Dịch câu hỏi
              </Label>
              <Textarea
                className="text-sm"
                rows={3}
                placeholder="Dịch câu hỏi (tùy chọn)…"
                {...register(`${baseName}.${index}.questionTranslation` as any)}
              />
            </div>
          )}
          {showExplanation && (
            <div className="flex flex-col gap-1">
              <Label className="text-xs font-medium text-muted-foreground">
                Giải thích
              </Label>
              <Textarea
                className="text-sm"
                placeholder="Giải thích đáp án (tùy chọn)…"
                rows={3}
                {...register(`${baseName}.${index}.explanation` as any)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
