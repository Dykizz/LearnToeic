"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  useFieldArray,
  useForm,
  FormProvider,
  useWatch,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  VocabularyItemFormValues,
  AdminCreateVocabularySetFormValues,
  adminCreateVocabularySetSchema,
} from "@/schemas/vocabularies";
import { DEFAULT_VOCAB } from "@/constants/vocabulary";
import { VocabularyItemRow } from "./VocabularyItemRow";
import {
  VocabularySetSource,
  VocabularySetVisibility,
} from "@/types/vocabularies";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

function parsePaste(raw: string): {
  items: VocabularyItemFormValues[];
  errors: string[];
} {
  const text = raw.trim();
  const errors: string[] = [];
  const items: VocabularyItemFormValues[] = [];

  const lines = text.split("\n").filter((l) => l.trim());
  let startLine = 0;
  if (lines[0]?.toLowerCase().includes("word")) startLine = 1;

  for (let i = startLine; i < lines.length; i++) {
    const parts = lines[i].split("|").map((p) => p.trim());
    if (parts.length < 4) {
      errors.push(
        `Dòng ${i + 1}: không đủ cột (cần ít nhất từ vựng | nghĩa | từ loại | phiên âm | độ khó (1-6) |)`,
      );
      continue;
    }
    const [
      word,
      meaning,
      partOfSpeech,
      pronunciation,
      diffStr,
      exampleSentence,
      meaningExample,
    ] = parts;
    if (!word || !meaning) {
      errors.push(`Dòng ${i + 1}: từ vựng hoặc nghĩa bị trống`);
      continue;
    }
    const opt = (v: string | undefined) =>
      v && v.trim() ? v.trim() : undefined;
    items.push({
      word,
      meaning,
      partOfSpeech,
      pronunciation,
      difficulty: Number(diffStr) || 3,
      exampleSentence: opt(exampleSentence),
      meaningExample: opt(meaningExample),
    });
  }
  return { items, errors };
}

interface VocabularySetFormProps {
  defaultValues?: Partial<AdminCreateVocabularySetFormValues>;
  onSubmit: (values: AdminCreateVocabularySetFormValues) => void;
  isPending: boolean;
  title: string;
  submitLabel: string;
}

export function VocabularySetForm({
  defaultValues,
  onSubmit,
  isPending,
  title,
  submitLabel,
}: VocabularySetFormProps) {
  const router = useRouter();
  const [raw, setRaw] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("manual");
  const listEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToEnd = () => {
    setTimeout(() => {
      listEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 50);
  };

  const methods = useForm<AdminCreateVocabularySetFormValues>({
    resolver: zodResolver(adminCreateVocabularySetSchema),
    defaultValues: {
      name: "",
      description: "",
      vocabularies: [{ ...DEFAULT_VOCAB }],
      source: VocabularySetSource.SYSTEM,
      visibility: VocabularySetVisibility.PRIVATE,
      ...defaultValues,
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = methods;

  const visibility = useWatch({
    control: methods.control,
    name: "visibility",
  });

  const watchedVocabularies = useWatch({
    control: methods.control,
    name: "vocabularies",
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: methods.control,
    name: "vocabularies",
  });

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const visibleFields = useMemo(() => {
    const entries = fields.map((field, index) => ({ field, index }));
    if (!normalizedSearch) {
      return entries;
    }

    return entries.filter(({ index }) => {
      const vocab = watchedVocabularies?.[index];
      const word = vocab?.word?.toLowerCase?.() ?? "";
      const meaning = vocab?.meaning?.toLowerCase?.() ?? "";
      return (
        word.includes(normalizedSearch) || meaning.includes(normalizedSearch)
      );
    });
  }, [fields, normalizedSearch, watchedVocabularies]);

  function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (!Array.isArray(data?.vocabularies)) {
          toast.error("File JSON không hợp lệ");
          return;
        }
        if (!methods.getValues("name"))
          methods.setValue("name", data.name ?? "");
        if (!methods.getValues("description"))
          methods.setValue("description", data.description ?? "");
        replace(data.vocabularies as VocabularyItemFormValues[]);
        setActiveTab("manual");
        scrollToEnd();
        toast.success(`Đã nhập ${data.vocabularies.length} từ từ file JSON`);
      } catch {
        toast.error("Không thể đọc file JSON");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleAddFromPaste() {
    if (!raw.trim()) return;
    const { items, errors } = parsePaste(raw);
    if (items.length > 0) {
      const existing = methods
        .getValues("vocabularies")
        .filter((v) => v.word.trim());
      replace([...existing, ...items]);
      setRaw("");
      setActiveTab("manual");
      scrollToEnd();
      toast.success(`Đã thêm ${items.length} từ vào danh sách`, {
        description:
          errors.length > 0
            ? `${errors.length} dòng bị lỗi và bị bỏ qua.`
            : undefined,
      });
    }
    if (items.length === 0 && errors.length > 0) {
      toast.error(`Không thêm được từ nào`, {
        description:
          errors.slice(0, 5).join("\n") +
          (errors.length > 5 ? `\n...và ${errors.length - 5} lỗi khác` : ""),
      });
    }
  }

  return (
    <FormProvider {...methods}>
      <main className="container mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <h1 className="mb-6 text-2xl font-bold tracking-tight">{title}</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <section className="rounded-xl border bg-card p-6 space-y-4">
            <h2 className="text-base font-semibold">Thông tin bộ từ</h2>

            <div className="space-y-1">
              <label className="text-sm font-medium">
                Tên bộ từ <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="VD: TOEIC 600 – Unit 1"
                {...register("name")}
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Mô tả</label>
              <Textarea
                placeholder="Mô tả ngắn về bộ từ..."
                rows={2}
                {...register("description")}
              />
            </div>

            <div className="flex gap-3">
              <Label>Cho người dùng xem</Label>
              <Switch
                checked={visibility === VocabularySetVisibility.PUBLIC}
                onCheckedChange={(checked) =>
                  methods.setValue(
                    "visibility",
                    checked
                      ? VocabularySetVisibility.PUBLIC
                      : VocabularySetVisibility.PRIVATE,
                  )
                }
              />
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-base font-semibold">
                Danh sách từ vựng
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({fields.length} từ)
                </span>
              </h2>
              {errors.vocabularies?.message && (
                <p className="text-xs text-destructive mt-0.5">
                  {errors.vocabularies.message}
                </p>
              )}
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="manual">Nhập thủ công</TabsTrigger>
                <TabsTrigger value="paste">Paste theo format</TabsTrigger>
                <TabsTrigger value="json">Nhập từ JSON</TabsTrigger>
              </TabsList>

              <TabsContent value="manual" className="mt-3 space-y-4">
                <Separator />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm theo từ vựng hoặc nghĩa để chỉnh sửa..."
                />
                {normalizedSearch ? (
                  <p className="text-xs text-muted-foreground">
                    Hiển thị {visibleFields.length}/{fields.length} từ phù hợp
                  </p>
                ) : null}
                <div className="space-y-3">
                  {visibleFields.length > 0 ? (
                    visibleFields.map(({ field, index }) => (
                      <VocabularyItemRow
                        key={field.id}
                        index={index}
                        onRemove={() => remove(index)}
                        canRemove={fields.length > 0}
                      />
                    ))
                  ) : (
                    <div className="rounded-md border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                      Không tìm thấy từ phù hợp với từ khóa &ldquo;
                      {searchTerm.trim()}
                      &rdquo;
                    </div>
                  )}
                  <div ref={listEndRef} />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-dashed"
                  onClick={() => {
                    append({ ...DEFAULT_VOCAB });
                    scrollToEnd();
                  }}
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  Thêm từ vựng
                </Button>
              </TabsContent>

              <TabsContent value="paste" className="mt-4 space-y-4">
                <div className="rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground space-y-1">
                  <p className="font-bold text-foreground">
                    Định dạng mẫu (mỗi dòng một từ, phân cách bằng |)
                  </p>
                  <p className="overflow-x-auto rounded bg-muted p-2 text-[11px]">
                    từ vựng | nghĩa | từ loại | phiên âm | độ khó (1-6) tương
                    ứng A1-C2 | câu ví dụ | nghĩa câu ví dụ
                  </p>
                  <div className="overflow-x-auto rounded bg-muted p-2 text-[11px]">
                    <strong>Ví dụ: </strong>
                    abandon | từ bỏ | verb | /əˈbændən/ | 3 | He abandoned his
                    car. | Anh ấy bỏ lại chiếc xe.
                  </div>
                </div>

                <Textarea
                  placeholder="Dán nội dung theo format"
                  className="min-h-48 text-sm"
                  value={raw}
                  onChange={(e) => setRaw(e.target.value)}
                />

                <div className="flex gap-2">
                  <Button
                    type="button"
                    disabled={!raw.trim()}
                    onClick={handleAddFromPaste}
                  >
                    <Plus className="mr-1.5 h-4 w-4" />
                    Thêm vào danh sách
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="json" className="mt-4 space-y-4">
                <div className="rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground space-y-1">
                  <p className="font-bold text-foreground">Nhập từ file JSON</p>
                  <p>
                    Chấp nhận file <code>.json</code> được xuất từ tính năng{" "}
                    <strong>Xuất JSON</strong> trong trang chi tiết bộ từ.
                  </p>
                  <p>
                    Tên và mô tả trong file sẽ tự động điền vào form nếu đang để
                    trống.
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleImportJson}
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-muted-foreground/30 bg-muted/20 py-12 transition-colors hover:border-primary/50 hover:bg-muted/40"
                >
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    Nhấn để chọn file JSON
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Hoặc kéo thả file vào đây
                  </span>
                </button>
              </TabsContent>
            </Tabs>
          </section>

          <div className="flex justify-end gap-3 border-t pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {submitLabel}
            </Button>
          </div>
        </form>
      </main>
    </FormProvider>
  );
}
