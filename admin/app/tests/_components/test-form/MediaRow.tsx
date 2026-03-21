/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CreateTestFormValues } from "@/schemas/test";
import type { MediaType } from "@/types/test";
import { MediaUploadField } from "./MediaUploadField";
import { MEDIA_TYPE_LABEL } from "./constants";

interface MediaRowProps {
  baseName: string;
  index: number;
  onRemove: () => void;
  /** When provided the mediaType selector is hidden and the type is fixed. */
  fixedType?: MediaType;
}

export function MediaRow({
  baseName,
  index,
  onRemove,
  fixedType,
}: MediaRowProps) {
  const { register, watch, control } = useFormContext<CreateTestFormValues>();
  const mediaType =
    (watch(`${baseName}.${index}.mediaType` as any) as MediaType) ?? fixedType;

  return (
    <div className="flex gap-2 items-start rounded-lg border p-3 bg-muted/30">
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          {fixedType ? (
            <span className="inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium w-40 shrink-0 bg-muted text-muted-foreground select-none">
              {MEDIA_TYPE_LABEL[fixedType]}
            </span>
          ) : (
            <Controller
              control={control}
              name={`${baseName}.${index}.mediaType` as any}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-40 shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AUDIO">🔊 Audio</SelectItem>
                    <SelectItem value="IMAGE">🖼️ Hình ảnh</SelectItem>
                    <SelectItem value="PASSAGE">📄 Đoạn văn</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          )}
          <Input
            className="flex-1"
            placeholder="Tiêu đề (tùy chọn)"
            {...register(`${baseName}.${index}.title` as any)}
          />
        </div>

        {mediaType === "PASSAGE" ? (
          <Textarea
            rows={4}
            placeholder="Nội dung đoạn văn..."
            {...register(`${baseName}.${index}.content` as any)}
          />
        ) : (
          <Controller
            control={control}
            name={`${baseName}.${index}.url` as any}
            render={({ field }) => (
              <MediaUploadField
                mediaType={mediaType as "AUDIO" | "IMAGE"}
                value={field.value ?? ""}
                onChange={field.onChange}
              />
            )}
          />
        )}
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="text-destructive shrink-0 mt-1"
        onClick={onRemove}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
