"use client";

import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import type { CreateTestFormValues } from "@/schemas/test";
import type { TestSkill } from "@/types/test";
import { useTestFormStore } from "@/stores/test-form-store";
import { LR_PARTS, SW_PARTS } from "./constants";

export function TestInfoPanel() {
  const resetUi = useTestFormStore((state) => state.resetUi);
  const { register, control, watch, getValues, reset } =
    useFormContext<CreateTestFormValues>();
  const { fields: partsFields } = useFieldArray({
    control,
    name: "parts",
  });
  const skill = watch("skill");

  function handleSkillChange(val: TestSkill) {
    const newParts = val === "LR" ? LR_PARTS : val === "SW" ? SW_PARTS : [];
    reset({ ...getValues(), skill: val, parts: newParts });
    resetUi();
  }

  const totalGroups = partsFields.reduce(
    (acc, p) => acc + (p.groups?.length ?? 0),
    0,
  );
  const totalQuestions = partsFields.reduce(
    (acc, p) =>
      acc +
      (p.groups ?? []).reduce(
        (a, g) => a + (g.questions?.length ?? 0) + (g.swQuestions?.length ?? 0),
        0,
      ),
    0,
  );

  return (
    <div className="rounded-xl border p-6 space-y-5 bg-card">
      <h2 className="text-lg font-semibold">Thông tin bài test</h2>

      <div className="space-y-1.5">
        <Label htmlFor="title">
          Tên bài test <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          placeholder="VD: TOEIC 2025 - ETS Vol.1 Test 1"
          {...register("title")}
        />
      </div>

      <div className="space-y-1.5">
        <Label>Phần thi</Label>
        <Select value={skill} onValueChange={handleSkillChange}>
          <SelectTrigger>
            <SelectValue placeholder="Chọn phần…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="LR">Nghe &amp; Đọc (L&amp;R)</SelectItem>
            <SelectItem value="SW">Nói &amp; Viết (S&amp;W)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Nguồn / Xuất xứ</Label>
          <Input placeholder="VD: ETS 2024" {...register("source")} />
        </div>
        <div className="space-y-1.5">
          <Label>Slug (URL)</Label>
          <Input
            placeholder="Tự động tạo từ tên nếu bỏ trống"
            {...register("slug")}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Mô tả</Label>
        <Textarea
          rows={3}
          placeholder="Mô tả ngắn về bài test…"
          {...register("description")}
        />
      </div>

      <Separator />

      <div className="flex items-start gap-3">
        <Controller
          control={control}
          name="isPublished"
          render={({ field }) => (
            <Switch
              id="isPublished"
              checked={field.value}
              onCheckedChange={field.onChange}
              className="mt-0.5"
            />
          )}
        />
        <div>
          <Label htmlFor="isPublished" className="cursor-pointer">
            Xuất bản ngay
          </Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Bài test sẽ hiển thị công khai với học viên
          </p>
        </div>
      </div>

      {partsFields.length > 0 && (
        <>
          <Separator />
          <div className="rounded-lg border bg-muted/40 p-4 space-y-2 text-sm">
            <p className="font-medium">Tổng quan cấu trúc</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-md bg-background border p-2">
                <p className="text-xl font-bold text-primary">
                  {partsFields.length}
                </p>
                <p className="text-xs text-muted-foreground">Parts</p>
              </div>
              <div className="rounded-md bg-background border p-2">
                <p className="text-xl font-bold text-primary">{totalGroups}</p>
                <p className="text-xs text-muted-foreground">Nhóm</p>
              </div>
              <div className="rounded-md bg-background border p-2">
                <p className="text-xl font-bold text-primary">
                  {totalQuestions}
                </p>
                <p className="text-xs text-muted-foreground">Câu hỏi</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
