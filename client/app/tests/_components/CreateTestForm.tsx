"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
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
import { useCreateTest } from "@/services/test";
import { LR_PARTS } from "./test-form/constants";
import { TestInfoPanel } from "./test-form/TestInfoPanel";
import { PartPanel } from "./test-form/PartPanel";
import { TestSkill, TestType } from "@/types/test";
import lrTemplate from "../templates/test-template-lr.json";
import swTemplate from "../templates/test-template-sw.json";
import { buildCreateTestPayload } from "./test-form/payload";
import { PartNavigationItem } from "./test-form/PartNavigationItem";
import { useTestFormStore } from "@/stores/test-form-store";
import { useTestFormDraft } from "./test-form/use-test-form-draft";

export default function CreateTestForm() {
  const router = useRouter();
  const { mutate: createTest, isPending } = useCreateTest();
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const activeSection = useTestFormStore((state) => state.activeSection);
  const setActiveSection = useTestFormStore((state) => state.setActiveSection);
  const resetUi = useTestFormStore((state) => state.resetUi);

  const methods = useForm<CreateTestFormValues>({
    resolver: zodResolver(createTestSchema),
    defaultValues: {
      title: "",
      source: "",
      slug: "",
      type: TestType.FULL_TEST,
      skill: TestSkill.LR,
      description: "",
      isPublished: false,
      parts: LR_PARTS,
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = methods;
  const { clearDraft, hasDraft } = useTestFormDraft(methods);

  const { fields: partFields } = useFieldArray({ control, name: "parts" });
  const skill = useWatch({ control, name: "skill" });
  const title = useWatch({ control, name: "title" });

  useEffect(() => {
    resetUi();

    return () => {
      resetUi();
    };
  }, [resetUi]);

  function onSubmit(values: CreateTestFormValues) {
    createTest(buildCreateTestPayload(values), {
      onSuccess: () => {
        clearDraft();
        router.push("/tests");
      },
    });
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
          console.error("JSON validation error:", result.error);
          toast.error("JSON không hợp lệ: " + result.error.errors[0]?.message);
          return;
        }
        methods.reset(result.data);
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

  function handleDownloadLrTemplate() {
    downloadJson(
      lrTemplate as unknown as CreateTestFormValues,
      "test-template-lr.json",
    );
  }

  function handleDownloadSwTemplate() {
    downloadJson(
      swTemplate as unknown as CreateTestFormValues,
      "test-template-sw.json",
    );
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="min-h-screen bg-background"
      >
        {/* ── Top bar ── */}
        <div className="sticky top-16 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-3 h-14">
            <BackButton />
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-semibold truncate">
                {title || "Tạo bài Test TOEIC"}
              </h1>
              <p className="text-xs text-muted-foreground">
                {skill === TestSkill.LR
                  ? "Listening & Reading"
                  : skill === TestSkill.SW
                    ? "Speaking & Writing"
                    : "Hỗn hợp"}
                · {partFields.length} parts
              </p>
            </div>
            {errors.title && (
              <p className="text-xs text-destructive hidden sm:block">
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
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 shrink-0 hidden sm:flex"
              onClick={() => jsonInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              Nhập JSON
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 shrink-0 hidden sm:flex text-muted-foreground"
                >
                  <Download className="h-3.5 w-3.5" />
                  Tải mẫu
                  <ChevronDownIcon className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleDownloadLrTemplate}>
                  Mẫu L&R (7 parts)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDownloadSwTemplate}>
                  Mẫu S&W (8 parts)
                </DropdownMenuItem>
                {hasDraft && (
                  <DropdownMenuItem onClick={handleClearDraft}>
                    Xóa bản nháp cục bộ
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              type="submit"
              disabled={isPending}
              className="gap-2 shrink-0"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isPending ? "Đang lưu…" : "Tạo bài test"}
            </Button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row gap-4 md:gap-6">
          {/* Sidebar */}
          <aside className="w-56 shrink-0 hidden md:block">
            <nav className="space-y-1 sticky top-36">
              <button
                type="button"
                onClick={() => setActiveSection("info")}
                className={cn(
                  "w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium flex items-center gap-2 transition-colors",
                  activeSection === "info"
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-foreground",
                )}
              >
                <Settings className="h-4 w-4 shrink-0" />
                <span>Thông tin chung</span>
              </button>

              {partFields.length > 0 && (
                <>
                  <Separator className="my-2" />
                  <p className="px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider pb-1">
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

          {/* Mobile part tabs */}
          <div className="md:hidden">
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => setActiveSection("info")}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border",
                  activeSection === "info"
                    ? "bg-primary text-primary-foreground border-primary"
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

          {/* Main content */}
          <main className="flex-1 min-w-0">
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
