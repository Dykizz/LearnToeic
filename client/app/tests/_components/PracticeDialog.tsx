"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ITestBase } from "@/types/test";
import { BookOpen, Clock, Zap } from "lucide-react";

// ─── Thời gian chuẩn TOEIC (giây) ────────────────────────────────────────────
export const PART_CONFIG: Record<
  number,
  {
    label: string;
    recommendedSeconds: number;
    questions: number;
    skill: "L" | "R";
  }
> = {
  1: { label: "Part 1", recommendedSeconds: 3 * 60, questions: 6, skill: "L" },
  2: { label: "Part 2", recommendedSeconds: 9 * 60, questions: 25, skill: "L" },
  3: {
    label: "Part 3",
    recommendedSeconds: 17 * 60,
    questions: 39,
    skill: "L",
  },
  4: {
    label: "Part 4",
    recommendedSeconds: 16 * 60,
    questions: 30,
    skill: "L",
  },
  5: {
    label: "Part 5",
    recommendedSeconds: 10 * 60, // giảm xuống
    questions: 30,
    skill: "R",
  },
  6: {
    label: "Part 6",
    recommendedSeconds: 8 * 60,
    questions: 16,
    skill: "R",
  },
  7: {
    label: "Part 7",
    recommendedSeconds: 57 * 60, // tăng lên
    questions: 54,
    skill: "R",
  },
};

function toMinutes(seconds: number) {
  return Math.round(seconds / 60);
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}g ${m % 60}p`;
  return `${m} phút`;
}

interface PracticeDialogProps {
  test: ITestBase | null;
  onClose: () => void;
}

export function PracticeDialog({ test, onClose }: PracticeDialogProps) {
  const router = useRouter();

  const availableParts = test
    ? Array.from({ length: test.totalParts }, (_, i) => i + 1).filter(
        (p) => PART_CONFIG[p],
      )
    : [];

  const [mode, setMode] = useState<"full" | "custom">("full");
  const [selectedParts, setSelectedParts] = useState<Set<number>>(
    () => new Set(availableParts),
  );
  const [customMinutes, setCustomMinutes] = useState("");

  if (!test) return null;

  const recommendedMinutes = [...selectedParts].reduce(
    (sum, p) => sum + toMinutes(PART_CONFIG[p]?.recommendedSeconds ?? 0),
    0,
  );
  const fullDurationMinutes = availableParts.reduce(
    (sum, p) => sum + toMinutes(PART_CONFIG[p]?.recommendedSeconds ?? 0),
    0,
  );

  const effectiveMinutes =
    mode === "full"
      ? customMinutes !== ""
        ? Math.max(1, parseInt(customMinutes) || 1)
        : fullDurationMinutes
      : customMinutes !== ""
        ? Math.max(1, parseInt(customMinutes) || 1)
        : recommendedMinutes;

  const togglePart = (part: number) => {
    setSelectedParts((prev) => {
      const next = new Set(prev);
      if (next.has(part)) {
        next.delete(part);
      } else {
        next.add(part);
      }
      return next;
    });
    setCustomMinutes("");
  };

  const handleStart = () => {
    const base = `/tests/${test.slug}/practice-test`;
    const durationSeconds = effectiveMinutes * 60;
    if (mode === "full") {
      router.push(`${base}?parts=1,2,3,4,5,6,7&duration=${durationSeconds}`);
    } else {
      const parts = [...selectedParts].sort().join(",");
      router.push(`${base}?parts=${parts}&duration=${durationSeconds}`);
    }
    onClose();
  };

  const canStart = mode === "full" || selectedParts.size > 0;

  return (
    <Dialog open={Boolean(test)} onOpenChange={onClose}>
      <DialogContent
        className="flex flex-col gap-0 p-0 sm:max-w-md overflow-hidden"
        style={{ maxHeight: "min(90vh, 700px)" }}
      >
        {/* ── Header ── */}
        <div className="px-6 pt-6 pb-4 shrink-0">
          <DialogHeader>
            <DialogTitle className="text-primary">Luyện thi</DialogTitle>
            <DialogDescription className="line-clamp-1 text-sm">
              {test.title}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-2 mt-4">
            {(["full", "custom"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setCustomMinutes("");
                }}
                className={[
                  "flex flex-col items-center gap-1 rounded-xl border-2 py-3 text-sm font-semibold transition-all",
                  mode === m
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50",
                ].join(" ")}
              >
                {m === "full" ? (
                  <BookOpen className="size-4" />
                ) : (
                  <Zap className="size-4" />
                )}
                <span>{m === "full" ? "Full Test" : "Chọn Part"}</span>
                <span
                  className={[
                    "text-[11px] font-normal",
                    mode === m
                      ? "text-primary-foreground/80"
                      : "text-slate-400",
                  ].join(" ")}
                >
                  {m === "full"
                    ? formatDuration(fullDurationMinutes * 60)
                    : "Tùy chỉnh"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <Separator />

        {/* ── Scrollable body: chiều cao = dialog - header(~140px) - footer(~65px) - 2 separator(2px) ── */}
        <ScrollArea className="flex-1 min-h-0 overflow-auto">
          <div className="px-6 py-4 space-y-4">
            {/* Danh sách part (chỉ custom) */}
            {mode === "custom" && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Chọn part luyện tập
                </p>
                <div className="space-y-1.5">
                  {availableParts.map((partNum) => {
                    const cfg = PART_CONFIG[partNum];
                    const checked = selectedParts.has(partNum);
                    return (
                      <label
                        key={partNum}
                        className={[
                          "flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 transition-colors",
                          checked
                            ? "border-primary/20 bg-primary/5"
                            : "border-slate-100 hover:border-slate-200 hover:bg-slate-50",
                        ].join(" ")}
                      >
                        <div className="flex items-center gap-2.5">
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => togglePart(partNum)}
                            className="border-slate-400 shrink-0"
                          />
                          <div>
                            <p className="text-sm font-semibold text-slate-700">
                              {cfg.label}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {cfg.questions} câu ·{" "}
                              <span
                                className={
                                  cfg.skill === "L"
                                    ? "text-blue-500"
                                    : "text-emerald-500"
                                }
                              >
                                {cfg.skill === "L" ? "Listening" : "Reading"}
                              </span>
                            </p>
                          </div>
                        </div>
                        <span className="flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
                          <Clock className="size-3" />
                          {formatDuration(cfg.recommendedSeconds)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Thời gian thi */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Thời gian thi
              </p>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    type="number"
                    min={1}
                    max={300}
                    placeholder={String(
                      mode === "full"
                        ? fullDurationMinutes
                        : recommendedMinutes,
                    )}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    className="pr-14 text-sm"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                    phút
                  </span>
                </div>
                {customMinutes !== "" && (
                  <button
                    type="button"
                    onClick={() => setCustomMinutes("")}
                    className="text-xs text-slate-400 hover:text-slate-600 shrink-0"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>

        <Separator />

        {/* ── Footer ── */}
        <div className="px-6 py-4 shrink-0 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500 leading-tight">
            {mode === "full" ? (
              <>
                {test.totalParts} parts · {test.totalQuestions} câu
              </>
            ) : selectedParts.size > 0 ? (
              <>
                {selectedParts.size} parts ·{" "}
                {[...selectedParts].reduce(
                  (s, p) => s + PART_CONFIG[p].questions,
                  0,
                )}{" "}
                câu
              </>
            ) : (
              "Chưa chọn part nào"
            )}
            {canStart && (
              <span className="font-semibold text-primary">
                {" "}
                · {formatDuration(effectiveMinutes * 60)}
              </span>
            )}
          </p>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={onClose}>
              Hủy
            </Button>
            <Button
              size="sm"
              disabled={!canStart}
              onClick={handleStart}
              className="bg-success text-success-foreground hover:bg-success/90"
            >
              Bắt đầu
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
