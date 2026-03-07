"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ILearningCard } from "@/types/learn-vocabulary";
import { shuffle } from "@/lib/utils";
import QuizCard from "@/components/common/QuizCard";

function buildOptions(
  correct: ILearningCard,
  pool: ILearningCard[],
): ILearningCard[] {
  // Loại đáp án trùng id hoặc trùng từ (khác bộ nhưng cùng word)
  const seenWords = new Set([correct.word.toLowerCase()]);
  const others = shuffle(
    pool.filter((v) => {
      if (v.id === correct.id) return false;
      const w = v.word.toLowerCase();
      if (seenWords.has(w)) return false;
      seenWords.add(w);
      return true;
    }),
  ).slice(0, 3);
  return shuffle([correct, ...others]);
}

interface Props {
  card: ILearningCard;
  pool: ILearningCard[];
  onResult: (isCorrect: boolean) => void;
  onAutoNextChange?: (enabled: boolean) => void;
  autoNext?: boolean;
}

const AUTO_NEXT_DELAY = 700; // ms

export function LearningQuiz({
  card,
  pool,
  onResult,
  onAutoNextChange,
  autoNext,
}: Props) {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleNextRef = useRef<() => void>(() => {});

  const options = useMemo(
    () => buildOptions(card, pool),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [card.id],
  );

  const answered = selectedId !== null;
  const isCorrectAnswer = selectedId === card.id;

  // Cleanup timer khi unmount
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleSelect = (optId: number) => {
    if (answered) return;
    setSelectedId(optId);
    const correct = optId === card.id;

    if (autoNext && correct) {
      timerRef.current = setTimeout(() => onResult(true), AUTO_NEXT_DELAY);
    }
  };

  const handleNext = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    onResult(isCorrectAnswer);
  };

  useEffect(() => {
    handleNextRef.current = handleNext;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && answered) {
        e.preventDefault();
        handleNextRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [answered]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Label
            htmlFor="auto-next-quiz"
            className="text-sm text-muted-foreground cursor-pointer select-none"
          >
            Tự động chuyển
          </Label>
          <Switch
            id="auto-next-quiz"
            checked={autoNext}
            onCheckedChange={onAutoNextChange}
          />
        </div>
      </div>

      <QuizCard
        isQuestionMeaning={true}
        vocab={card}
        options={options}
        onSelectOption={handleSelect}
        selectedOpt={selectedId}
      />

      {answered && (
        <div className="flex justify-center">
          {" "}
          <Button onClick={handleNext} className="w-full sm:w-48">
            Tiếp theo
            <kbd className="ml-2 hidden sm:inline-flex items-center rounded border border-primary-foreground/30 px-1 py-0.5 text-[10px] font-mono opacity-70">
              Space
            </kbd>
          </Button>
        </div>
      )}
    </div>
  );
}
