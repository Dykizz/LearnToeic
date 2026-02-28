"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { IVocabulary } from "@/app/types/vocabularies";
import { cn } from "@/lib/utils";
import { speakByLang } from "@/lib/tts";

interface QuizModeProps {
  vocabularies: IVocabulary[];
  language: string;
  onNext?: (completedCount: number) => void;
  onComplete: (correct: number, total: number) => void;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildOptions(correct: IVocabulary, all: IVocabulary[]): IVocabulary[] {
  const others = shuffle(all.filter((v) => v.id !== correct.id)).slice(0, 3);
  return shuffle([correct, ...others]);
}

/** Tạo mảng direction ngẫu nhiên cho toàn bộ bài */
function buildDirections(length: number): boolean[] {
  return Array.from({ length }, () => Math.random() < 0.5);
}

const AUTO_NEXT_DELAY = 700; // ms

export function QuizMode({
  vocabularies,
  language,
  onNext,
  onComplete,
}: QuizModeProps) {
  const [index, setIndex] = useState(0);
  const [selectedEntry, setSelectedEntry] = useState<{
    idx: number;
    optId: number;
  } | null>(null);
  const [correct, setCorrect] = useState(0);
  const [autoNext, setAutoNext] = useState(false);
  const [directions] = useState<boolean[]>(() =>
    buildDirections(vocabularies.length),
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleNextRef = useRef<() => void>(() => {});

  const total = vocabularies.length;
  const vocab = vocabularies[index];
  const isLastQuestion = index + 1 >= total;
  const reversed = directions[index] ?? false;

  const options = useMemo(
    () => buildOptions(vocab, vocabularies),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index, vocab.id],
  );

  const selected = selectedEntry?.idx === index ? selectedEntry.optId : null;

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const advance = (newCorrect: number) => {
    if (isLastQuestion) {
      onNext?.(total);
      onComplete(newCorrect, total);
    } else {
      onNext?.(index + 1);
      setIndex((i) => i + 1);
    }
  };

  const handleSelect = (optId: number) => {
    if (selected !== null) return;
    setSelectedEntry({ idx: index, optId });
    const isCorrectAnswer = optId === vocab.id;
    const newCorrect = isCorrectAnswer ? correct + 1 : correct;
    if (isCorrectAnswer) setCorrect(newCorrect);

    // Auto-next chỉ khi trả lời đúng
    if (autoNext && isCorrectAnswer) {
      timerRef.current = setTimeout(() => advance(newCorrect), AUTO_NEXT_DELAY);
    }
  };

  const handleNext = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    advance(correct);
  };

  const answered = selected !== null;

  useEffect(() => {
    handleNextRef.current = handleNext;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !e.ctrlKey && answered) {
        e.preventDefault();
        handleNextRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [answered]);

  const questionLabel = reversed
    ? "Từ nào có nghĩa là?"
    : "Nghĩa của từ là gì?";
  const questionText = reversed ? vocab.meaning : vocab.word;
  const questionSub = reversed ? null : vocab.pronunciation;
  const questionNote = reversed ? null : vocab.partOfSpeech;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end gap-2">
        <Label
          htmlFor="auto-next"
          className="text-sm text-muted-foreground cursor-pointer select-none"
        >
          Tự động chuyển
        </Label>
        <Switch
          id="auto-next"
          checked={autoNext}
          onCheckedChange={setAutoNext}
        />
      </div>

      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-8 px-6 text-center">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
            {questionLabel}
          </p>
          <div className="flex items-center justify-center">
            <p className="text-3xl font-bold">{questionText}</p>
            {!reversed && (
              <button
                onClick={() => speakByLang(vocab.word, language)}
                className="rounded-full p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                aria-label="Phát âm"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            )}
          </div>

          {questionSub && (
            <p className="text-sm text-muted-foreground">{questionSub}</p>
          )}
          {questionNote && (
            <p className="text-xs italic text-muted-foreground/70">
              {questionNote}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {options.map((opt) => {
          const isSelected = selected === opt.id;
          const isAnswer = opt.id === vocab.id;
          // Hiển thị từ EN khi reversed, nghĩa VI khi thường
          const optionText = reversed ? opt.word : opt.meaning;
          return (
            <button
              key={opt.id}
              onClick={() => handleSelect(opt.id)}
              disabled={answered}
              className={cn(
                "w-full rounded-lg border px-4 py-3 text-left text-sm font-medium transition-all",
                !answered &&
                  "hover:border-primary/40 hover:bg-primary/5 cursor-pointer",
                answered &&
                  isAnswer &&
                  "border-success bg-success/10 text-success",
                answered &&
                  isSelected &&
                  !isAnswer &&
                  "border-destructive bg-destructive/10 text-destructive",
                answered && !isSelected && !isAnswer && "opacity-50",
              )}
            >
              <span className="line-clamp-2">{optionText}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="flex flex-col items-center gap-3">
          <Button onClick={handleNext} className="w-full sm:w-48">
            {isLastQuestion ? "Xem kết quả" : "Câu tiếp theo"}
            <kbd className="ml-2 hidden sm:inline-flex items-center rounded border border-primary-foreground/30 px-1 py-0.5 text-[10px] font-mono opacity-70">
              Space
            </kbd>
          </Button>
        </div>
      )}
    </div>
  );
}
