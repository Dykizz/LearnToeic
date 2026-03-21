"use client";

import React, { useEffect, useRef } from "react";
import {
  useForm,
  useFieldArray,
  useWatch,
  FormProvider,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  Settings,
  Upload,
  Download,
  ChevronDown as ChevronDownIcon,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import BackButton from "@/components/common/BackButton";
import { createTestSchema, type CreateTestFormValues } from "@/schemas/test";
import { LR_PARTS } from "./test-form/constants";
import { TestInfoPanel } from "./test-form/TestInfoPanel";
import { PartPanel } from "./test-form/PartPanel";
import { TestSkill } from "@/types/test";
import lrTemplate from "../templates/test-template-lr.json";
import swTemplate from "../templates/test-template-sw.json";
import { PartNavigationItem } from "./test-form/PartNavigationItem";
import { useTestFormStore } from "@/stores/test-form-store";
import { useTestFormDraft } from "./test-form/use-test-form-draft";

// ── Types ──────────────────────────────────────────────────────────────────────

interface TestFormProps {
  mode?: "create" | "edit";
  defaultValues?: Partial<CreateTestFormValues>;
  onSubmit: (values: CreateTestFormValues) => void;
  isPending?: boolean;
}

const CREATE_DEFAULT_VALUES: CreateTestFormValues = {
  title: "",
  source: "",
  slug: "",
  skill: TestSkill.LR,
  description: "",
  isPublished: false,
  parts: LR_PARTS,
};

// ── Component ──────────────────────────────────────────────────────────────────

export function TestForm({
  mode = "create",
  defaultValues,
  onSubmit,
  isPending = false,
}: TestFormProps) {
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const activeSection = useTestFormStore((state) => state.activeSection);
  const setActiveSection = useTestFormStore((state) => state.setActiveSection);
  const resetUi = useTestFormStore((state) => state.resetUi);

  const isCreate = mode === "create";

  const methods = useForm<CreateTestFormValues>({
    resolver: zodResolver(createTestSchema),
    defaultValues: {
      ...CREATE_DEFAULT_VALUES,
      ...defaultValues,
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = methods;

  const { clearDraft, hasDraft } = useTestFormDraft(isCreate ? methods : null);

  const { fields: partFields } = useFieldArray({ control, name: "parts" });
  const skill = useWatch({ control, name: "skill" });
  const title = useWatch({ control, name: "title" });

  // Reset UI khi mount/unmount
  useEffect(() => {
    resetUi();
    return () => {
      resetUi();
    };
  }, [resetUi]);

  // Khi edit: sync defaultValues từ API vào form sau khi data load xong
  useEffect(() => {
    if (!isCreate && defaultValues) {
      reset({ ...CREATE_DEFAULT_VALUES, ...defaultValues });
      resetUi();
    }
    // defaultValues thay đổi khi API trả về data → reset form
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCreate, reset, resetUi]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  function handleFormSubmit(values: CreateTestFormValues) {
    onSubmit(values);
    if (isCreate) clearDraft();
  }

  function handleClearDraft() {
    clearDraft();
    toast.success("Đã xóa bản nháp cục bộ");
  }

  function handleJsonImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const raw = JSON.parse(ev.target?.result as string);
        const result = createTestSchema.safeParse(raw);
        if (!result.success) {
          toast.error("JSON không hợp lệ: " + result.error.errors[0]?.message);
          return;
        }
        reset(result.data);
        resetUi();
        toast.success("Đã nhập dữ liệu từ file JSON");
      } catch {
        toast.error("Không thể đọc file JSON");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function downloadJson(data: CreateTestFormValues, filename: string) {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  const skillLabel =
    skill === TestSkill.LR
      ? "Listening & Reading"
      : skill === TestSkill.SW
        ? "Speaking & Writing"
        : "Hỗn hợp";

  const submitLabel = isPending
    ? "Đang lưu…"
    : isCreate
      ? "Tạo bài thi"
      : "Lưu thay đổi";

  const pageTitle =
    title || (isCreate ? "Tạo bài thi TOEIC" : "Chỉnh sửa bài thi");

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="min-h-screen bg-background"
      >
        {/* Top bar */}
        <div className="sticky top-16 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
          <div className="mx-auto flex h-14 items-center gap-3 px-4 sm:px-6">
            <BackButton />

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-semibold">{pageTitle}</h1>
              <p className="text-xs text-muted-foreground">
                {skillLabel} · {partFields.length} parts
              </p>
            </div>

            {errors.title && (
              <p className="hidden text-xs text-destructive sm:block">
                {errors.title.message}
              </p>
            )}

            <input
              ref={jsonInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleJsonImport}
            />

            {/* Import JSON — chỉ hữu ích khi create */}
            {isCreate && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="hidden shrink-0 gap-1.5 sm:flex"
                onClick={() => jsonInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" />
                Nhập JSON
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="hidden shrink-0 gap-1.5 text-muted-foreground sm:flex"
                >
                  <Download className="h-3.5 w-3.5" />
                  Tải mẫu
                  <ChevronDownIcon className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() =>
                    downloadJson(
                      lrTemplate as unknown as CreateTestFormValues,
                      "test-template-lr.json",
                    )
                  }
                >
                  Mẫu L&R (7 parts)
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    downloadJson(
                      swTemplate as unknown as CreateTestFormValues,
                      "test-template-sw.json",
                    )
                  }
                >
                  Mẫu S&W (8 parts)
                </DropdownMenuItem>
                {isCreate && hasDraft && (
                  <DropdownMenuItem onClick={handleClearDraft}>
                    Xóa bản nháp cục bộ
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              type="submit"
              disabled={isPending}
              className="shrink-0 gap-2"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitLabel}
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="mx-auto flex flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:gap-6">
          {/* Sidebar */}
          <aside className="hidden w-56 shrink-0 md:block">
            <nav className="sticky top-36 space-y-1">
              <button
                type="button"
                onClick={() => setActiveSection("info")}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors text-left",
                  activeSection === "info"
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-muted",
                )}
              >
                <Settings className="h-4 w-4 shrink-0" />
                <span>Thông tin chung</span>
              </button>

              {partFields.length > 0 && (
                <>
                  <Separator className="my-2" />
                  <p className="pb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Các Part
                  </p>
                  {partFields.map((field, index) => (
                    <PartNavigationItem
                      key={field.id}
                      index={index}
                      mode="sidebar"
                    />
                  ))}
                </>
              )}
            </nav>
          </aside>

          {/* Mobile tabs */}
          <div className="md:hidden">
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => setActiveSection("info")}
                className={cn(
                  "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  activeSection === "info"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:bg-muted",
                )}
              >
                Thông tin
              </button>
              {partFields.map((field, index) => (
                <PartNavigationItem
                  key={field.id}
                  index={index}
                  mode="mobile"
                />
              ))}
            </div>
          </div>

          {/* Main */}
          <main className="min-w-0 flex-1">
            {activeSection === "info" ? (
              <TestInfoPanel />
            ) : typeof activeSection === "number" ? (
              <PartPanel key={activeSection} partIdx={activeSection} />
            ) : null}
          </main>
        </div>
      </form>
    </FormProvider>
  );
}
