/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { CreateTestFormValues } from "@/schemas/test";
import { defaultGroup } from "./constants";
import { GroupCard } from "./GroupCard";
import { PartSkill } from "@/types/test";
import { MediaUploadField } from "./MediaUploadField";
import {
  getGroupQuestionStartIndex,
  getPartQuestionStartIndex,
} from "./selectors";

interface PartPanelProps {
  partIdx: number;
}

export function PartPanel({ partIdx }: PartPanelProps) {
  const { register, control, setValue } =
    useFormContext<CreateTestFormValues>();
  const allParts = useWatch({
    control,
    name: "parts",
  }) as CreateTestFormValues["parts"];
  const part = useWatch({
    control,
    name: `parts.${partIdx}` as const,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: `parts.${partIdx}.groups` as any,
  });

  const partQuestionStartIndex = getPartQuestionStartIndex(allParts, partIdx);

  return (
    <div className="space-y-5">
      {/* Part metadata */}
      <div className="rounded-xl border p-4 bg-card space-y-4">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Tên part</Label>
            <Input
              placeholder="Tên part…"
              {...register(`parts.${partIdx}.title`)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Hướng dẫn cho thí sinh</Label>
            <Textarea
              rows={2}
              placeholder="Hướng dẫn…"
              {...register(`parts.${partIdx}.instructions`)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Audio chỉ dẫn cho part</Label>
          <MediaUploadField
            mediaType="AUDIO"
            value={part?.instructionAudioUrl ?? ""}
            onChange={(url) =>
              setValue(`parts.${partIdx}.instructionAudioUrl`, url, {
                shouldDirty: true,
              })
            }
          />
        </div>
      </div>

      {/* Groups */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            Nhóm câu hỏi <Badge variant="outline">{fields.length}</Badge>
          </h3>
          <Button
            type="button"
            size="sm"
            className="gap-1.5"
            onClick={() =>
              append(
                defaultGroup(
                  part?.skill ?? PartSkill.LISTENING,
                  part?.partNumber ?? 1,
                  fields.length + 1,
                ),
              )
            }
          >
            <Plus className="h-4 w-4" /> Thêm nhóm
          </Button>
        </div>

        {fields.length === 0 && (
          <div className="rounded-xl border border-dashed p-10 text-center">
            <p className="text-muted-foreground text-sm">
              Chưa có nhóm câu hỏi nào.
            </p>
            <p className="text-muted-foreground text-xs mt-1">
              Nhấn{" "}
              <span className="font-semibold text-foreground">Thêm nhóm</span>{" "}
              để bắt đầu soạn câu hỏi.
            </p>
          </div>
        )}

        {fields.map((f, gi) => (
          <GroupCard
            key={f.id}
            groupId={f.id}
            partIdx={partIdx}
            groupIdx={gi}
            skill={part?.skill ?? PartSkill.LISTENING}
            partNumber={part?.partNumber ?? 1}
            questionStartIndex={getGroupQuestionStartIndex(
              part,
              gi,
              partQuestionStartIndex,
            )}
            onRemove={() => remove(gi)}
          />
        ))}
      </div>
    </div>
  );
}
