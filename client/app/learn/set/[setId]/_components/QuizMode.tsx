"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { IVocabulary } from "@/types/vocabularies";
import QuizCard from "@/components/common/QuizCard";
import { shuffle } from "@/lib/utils";

interface QuizModeProps {
  vocabularies: IVocabulary[];
  onAnswer: (isCorrect: boolean) => void;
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

export function QuizMode({ vocabularies, onAnswer }: QuizModeProps) {
  const [index, setIndex] = useState(0);

  const [correct, setCorrect] = useState(0);
  const [autoNext, setAutoNext] = useState(false);
  const [directions] = useState<boolean[]>(() =>
    buildDirections(vocabularies.length),
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleNextRef = useRef<() => void>(() => {});
  const [selectedOptId, setSelectedOptId] = useState<number | null>(null);
  const total = vocabularies.length;
  const vocab = vocabularies[index];
  const isLastQuestion = index + 1 >= total;
  const reversed = directions[index] ?? false;

  const options = useMemo(
    () => buildOptions(vocab, vocabularies),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index, vocab.id],
  );

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const advance = () => {
    if (!isLastQuestion) {
      setIndex((i) => i + 1);
      setSelectedOptId(null);
    }
    setSelectedOptId(null);
  };

  const handleSelect = (optId: number) => {
    setSelectedOptId(optId);
    onAnswer(optId === vocab.id);
    const isCorrectAnswer = optId === vocab.id;

    const newCorrect = isCorrectAnswer ? correct + 1 : correct;
    if (isCorrectAnswer) setCorrect(newCorrect);

    // Auto-next chỉ khi trả lời đúng
    if (autoNext && isCorrectAnswer) {
      timerRef.current = setTimeout(() => advance(), AUTO_NEXT_DELAY);
    }
  };

  const handleNext = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    advance();
  };

  useEffect(() => {
    handleNextRef.current = handleNext;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !e.ctrlKey && selectedOptId !== null) {
        e.preventDefault();
        handleNextRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedOptId]);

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

      <QuizCard
        vocab={vocab}
        isQuestionMeaning={reversed}
        options={options}
        selectedOpt={selectedOptId}
        onSelectOption={handleSelect}
      />

      {selectedOptId != null && (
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
