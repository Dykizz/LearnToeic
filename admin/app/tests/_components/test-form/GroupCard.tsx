/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import type { CreateTestFormValues } from "@/schemas/test";
import { MediaType, PartSkill } from "@/types/test";
import { useTestFormStore } from "@/stores/test-form-store";
import { canBulkUploadMedia, getPartFormConfig } from "./config";
import { newLrQ, newMedia, newSwQ } from "./constants";
import { MediaRow } from "./MediaRow";
import { MediaBulkUploadButton } from "./MediaBulkUploadButton";
import { QuestionRow } from "./QuestionRow";
import { SwQuestionRow } from "./SwQuestionRow";

interface GroupCardProps {
  groupId: string;
  partIdx: number;
  groupIdx: number;
  skill: PartSkill;
  partNumber: number;
  questionStartIndex: number;
  onRemove: () => void;
}

export function GroupCard({
  groupId,
  partIdx,
  groupIdx,
  skill,
  partNumber,
  questionStartIndex,
  onRemove,
}: GroupCardProps) {
  const { register, control } = useFormContext<CreateTestFormValues>();
  const open = useTestFormStore((state) => state.openGroups[groupId] ?? true);
  const toggleGroup = useTestFormStore((state) => state.toggleGroup);
  const partConfig = getPartFormConfig(skill, partNumber);
  const baseName = `parts.${partIdx}.groups.${groupIdx}`;
  const hasMedia =
    partConfig.media.fixedMedia.length > 0 || partConfig.media.allowAddMedia;
  const addMediaType = partConfig.media.addMediaType ?? MediaType.AUDIO;
  const showBulkUpload = canBulkUploadMedia(partConfig);

  const {
    fields: mediaFields,
    append: appendMedia,
    remove: removeMedia,
  } = useFieldArray({
    control,
    name: `parts.${partIdx}.groups.${groupIdx}.media` as any,
  });

  const {
    fields: questionFields,
    append: appendQuestion,
    remove: removeQuestion,
  } = useFieldArray({
    control,
    name: `parts.${partIdx}.groups.${groupIdx}.questions` as any,
  });

  const {
    fields: swQuestionFields,
    append: appendSwQuestion,
    remove: removeSwQuestion,
  } = useFieldArray({
    control,
    name: `parts.${partIdx}.groups.${groupIdx}.swQuestions` as any,
  });

  const totalItems = partConfig.isSwPart
    ? swQuestionFields.length
    : questionFields.length;

  return (
    <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
      <div
        className="flex items-center gap-2 px-4 py-2.5 bg-muted/40 cursor-pointer select-none"
        onClick={() => toggleGroup(groupId)}
      >
        <span className="font-semibold text-sm text-muted-foreground shrink-0">
          Nhóm {groupIdx + 1}
        </span>
        <Input
          className="flex-1 h-7 text-sm border-none bg-transparent shadow-none focus-visible:ring-0 px-1"
          placeholder="Ghi chú ngữ cảnh…"
          onClick={(event) => event.stopPropagation()}
          {...register(`${baseName}.contextNote` as any)}
        />
        <div className="flex items-center gap-1 shrink-0 text-xs text-muted-foreground">
          <span>{mediaFields.length} media</span>
          <span>·</span>
          <span>{totalItems} câu</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          onClick={(event) => {
            event.stopPropagation();
            toggleGroup(groupId);
          }}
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
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {open && (
        <div className="p-4 space-y-4">
          {hasMedia && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground shrink-0">
                  Media / Tài liệu
                </Label>
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  {showBulkUpload && (
                    <MediaBulkUploadButton
                      onUploaded={(items) =>
                        items.forEach(({ mediaType, result }, index) =>
                          appendMedia({
                            ...newMedia(
                              mediaFields.length + index + 1,
                              mediaType as MediaType,
                            ),
                            url: result.url,
                          }),
                        )
                      }
                    />
                  )}
                  {partConfig.media.allowAddMedia && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 gap-1 text-xs"
                      onClick={() =>
                        appendMedia(
                          newMedia(mediaFields.length + 1, addMediaType),
                        )
                      }
                    >
                      <Plus className="h-3 w-3" /> Thêm thủ công
                    </Button>
                  )}
                </div>
              </div>
              {mediaFields.length === 0 && (
                <p className="text-xs text-muted-foreground italic">
                  Chưa có media.
                </p>
              )}
              {mediaFields.map((field, mediaIndex) => (
                <MediaRow
                  key={field.id}
                  baseName={`${baseName}.media`}
                  index={mediaIndex}
                  onRemove={() => removeMedia(mediaIndex)}
                  fixedType={partConfig.media.fixedMedia[mediaIndex]}
                />
              ))}
            </div>
          )}

          {hasMedia && <Separator />}

          {(partConfig.groupFields.showTranscript ||
            partConfig.groupFields.showTranslation) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {partConfig.groupFields.showTranscript && (
                <div className="flex flex-col gap-1">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Transcript
                  </Label>
                  <Textarea
                    className="text-sm"
                    rows={3}
                    placeholder="Nội dung transcript (tùy chọn)…"
                    {...register(`${baseName}.transcript` as any)}
                  />
                </div>
              )}
              {partConfig.groupFields.showTranslation && (
                <div className="flex flex-col gap-1">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Dịch (Translation)
                  </Label>
                  <Textarea
                    className="text-sm"
                    rows={3}
                    placeholder="Bản dịch (tùy chọn)…"
                    {...register(`${baseName}.translation` as any)}
                  />
                </div>
              )}
            </div>
          )}

          {(partConfig.groupFields.showTranscript ||
            partConfig.groupFields.showTranslation) && <Separator />}

          {!partConfig.isSwPart && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Câu hỏi ({questionFields.length})
                </Label>
                {partConfig.lrQuestions.allowManualAppend && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1 text-xs"
                    onClick={() =>
                      appendQuestion(newLrQ(questionFields.length + 1))
                    }
                  >
                    <Plus className="h-3 w-3" /> Thêm câu hỏi
                  </Button>
                )}
              </div>
              {questionFields.length === 0 && (
                <p className="text-xs text-muted-foreground italic">
                  Chưa có câu hỏi.
                </p>
              )}
              {questionFields.map((field, questionIndex) => (
                <QuestionRow
                  key={field.id}
                  rowId={field.id}
                  baseName={`${baseName}.questions`}
                  index={questionIndex}
                  questionNumber={questionStartIndex + questionIndex + 1}
                  onRemove={() => removeQuestion(questionIndex)}
                  optionLabels={partConfig.lrQuestions.optionLabels}
                  showQuestionTranslation={
                    partConfig.lrQuestions.showQuestionTranslation
                  }
                  showExplanation={partConfig.lrQuestions.showExplanation}
                />
              ))}
            </div>
          )}

          {partConfig.isSwPart && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  {partConfig.swQuestions.itemLabel} ({swQuestionFields.length})
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1 text-xs"
                  onClick={() =>
                    appendSwQuestion(
                      newSwQ(
                        swQuestionFields.length + 1,
                        skill,
                        partConfig.swQuestions.defaultResponseType,
                      ),
                    )
                  }
                >
                  <Plus className="h-3 w-3" /> Thêm câu
                </Button>
              </div>
              {swQuestionFields.length === 0 && (
                <p className="text-xs text-muted-foreground italic">
                  Chưa có câu.
                </p>
              )}
              {swQuestionFields.map((field, questionIndex) => (
                <SwQuestionRow
                  key={field.id}
                  rowId={field.id}
                  baseName={`${baseName}.swQuestions`}
                  index={questionIndex}
                  questionNumber={questionStartIndex + questionIndex + 1}
                  showAudioUrl={partConfig.swQuestions.showAudioUpload}
                  onRemove={() => removeSwQuestion(questionIndex)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
