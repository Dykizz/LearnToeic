"use client";

import { Trash2 } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreateVocabularySetFormValues } from "@/schemas/vocabularies";

const DIFFICULTY_LABELS = [
  { value: "1", label: "A1" },
  { value: "2", label: "A2" },
  { value: "3", label: "B1" },
  { value: "4", label: "B2" },
  { value: "5", label: "C1" },
  { value: "6", label: "C2" },
];

interface VocabularyItemRowProps {
  index: number;
  onRemove: () => void;
  canRemove: boolean;
}

export function VocabularyItemRow({
  index,
  onRemove,
  canRemove,
}: VocabularyItemRowProps) {
  const {
    register,
    setValue,
    control,
    formState: { errors },
  } = useFormContext<CreateVocabularySetFormValues>();

  const difficulty = useWatch({
    control,
    name: `vocabularies.${index}.difficulty`,
  });

  const err = errors.vocabularies?.[index];

  return (
    <div className="group relative rounded-lg border bg-card p-4 transition-colors hover:border-primary/30">
      <span className="absolute -left-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-sm">
        {index + 1}
      </span>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Từ vựng <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="abandon"
            {...register(`vocabularies.${index}.word`)}
            className={err?.word ? "border-destructive" : ""}
          />
          {err?.word && (
            <p className="text-xs text-destructive">{err.word.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Nghĩa <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="bỏ rơi, từ bỏ"
            {...register(`vocabularies.${index}.meaning`)}
            className={err?.meaning ? "border-destructive" : ""}
          />
          {err?.meaning && (
            <p className="text-xs text-destructive">{err.meaning.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Cấp độ <span className="text-destructive">*</span>
          </label>
          <Select
            value={String(difficulty ?? 3)}
            onValueChange={(v) =>
              setValue(`vocabularies.${index}.difficulty`, Number(v), {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger className="w-22.5">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DIFFICULTY_LABELS.map((d) => (
                <SelectItem key={d.value} value={d.value}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Từ loại <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="verb / noun..."
            {...register(`vocabularies.${index}.partOfSpeech`)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Phiên âm <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="/ə'bændən/"
            {...register(`vocabularies.${index}.pronunciation`)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Câu ví dụ
          </label>
          <Input
            placeholder="He abandoned his car."
            {...register(`vocabularies.${index}.exampleSentence`)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Nghĩa ví dụ
          </label>
          <Input
            placeholder="Anh ấy bỏ lại chiếc xe."
            {...register(`vocabularies.${index}.meaningExample`)}
          />
        </div>
      </div>

      {canRemove && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 h-7 w-7 opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
          onClick={onRemove}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
