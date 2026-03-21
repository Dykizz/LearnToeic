/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Controller, useFormContext } from "react-hook-form";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CreateTestFormValues } from "@/schemas/test";
import { ResponseType } from "@/types/test";
import { useTestFormStore } from "@/stores/test-form-store";
import { MediaUploadField } from "./MediaUploadField";

interface SwQuestionRowProps {
  rowId: string;
  baseName: string;
  index: number;
  questionNumber: number;
  showAudioUrl?: boolean;
  onRemove: () => void;
}

export function SwQuestionRow({
  rowId,
  baseName,
  index,
  questionNumber,
  showAudioUrl = false,
  onRemove,
}: SwQuestionRowProps) {
  const { register, control } = useFormContext<CreateTestFormValues>();
  const open = useTestFormStore(
    (state) => state.openSwQuestions[rowId] ?? true,
  );
  const toggleSwQuestion = useTestFormStore((state) => state.toggleSwQuestion);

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
          placeholder="Đề bài / câu hỏi (tùy chọn)…"
          {...register(`${baseName}.${index}.questionText` as any)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          onClick={() => toggleSwQuestion(rowId)}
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
        <div className="px-3 pb-3 border-t pt-2 space-y-2">
          <div className="flex items-center gap-3">
            <Label className="text-xs shrink-0 text-muted-foreground">
              Kiểu phản hồi:
            </Label>
            <Controller
              control={control}
              name={`${baseName}.${index}.responseType` as any}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-32 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ResponseType.AUDIO}>Audio</SelectItem>
                    <SelectItem value={ResponseType.TEXT}>Văn bản</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          {showAudioUrl && (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">
                Audio câu hỏi
              </Label>
              <Controller
                control={control}
                name={`${baseName}.${index}.audioUrl` as any}
                render={({ field }) => (
                  <MediaUploadField
                    mediaType="AUDIO"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          )}
          <Textarea
            rows={3}
            className="text-sm"
            placeholder="Câu trả lời / đáp án mẫu (tùy chọn)…"
            {...register(`${baseName}.${index}.sampleAnswer` as any)}
          />
        </div>
      )}
    </div>
  );
}
