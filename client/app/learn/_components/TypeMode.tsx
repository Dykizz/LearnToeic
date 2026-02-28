"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { IVocabulary } from "@/app/types/vocabularies";
import { cn } from "@/lib/utils";

const AUTO_NEXT_DELAY = 700; // ms

interface TypeModeProps {
  vocabularies: IVocabulary[];
  onNext?: (completedCount: number) => void;
  onComplete: (correct: number, total: number) => void;
}

function normChar(c: string) {
  return c.trim().toLowerCase();
}

interface LetterInputProps {
  vocab: IVocabulary;
  isLast: boolean;
  autoNext: boolean;
  onAdvance: (wasCorrect: boolean) => void;
}

function LetterInput({ vocab, autoNext, onAdvance }: LetterInputProps) {
  const answer = vocab.word;
  const answerNorm = answer.toLowerCase();

  const [letters, setLetters] = useState<string[]>(() =>
    Array(answer.length).fill(""),
  );
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasAdvancedRef = useRef(false);
  const handleHintRef = useRef<() => void>(() => {});
  const doAdvanceRef = useRef<() => void>(() => {});

  useEffect(() => {
    setTimeout(() => inputRefs.current[0]?.focus(), 50);
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const getStatus = (i: number): "correct" | "wrong" | "empty" => {
    const l = letters[i];
    if (!l) return "empty";
    return normChar(l) === answerNorm[i] ? "correct" : "wrong";
  };

  const isCorrectAnswer = letters.map(normChar).join("") === answerNorm;
  const allFilled = letters.every((l) => l !== "");
  const done = isCorrectAnswer && allFilled;

  const handleChange = (i: number, value: string) => {
    if (done) return;
    const char = value.replace(/\s/g, "").slice(-1);
    const next = [...letters];
    next[i] = char;
    setLetters(next);
    if (char && i < answer.length - 1) {
      inputRefs.current[i + 1]?.focus();
    }
  };

  const handleKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...letters];
      if (next[i]) {
        next[i] = "";
        setLetters(next);
      } else if (i > 0) {
        next[i - 1] = "";
        setLetters(next);
        inputRefs.current[i - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && i > 0) {
      inputRefs.current[i - 1]?.focus();
    } else if (e.key === "ArrowRight" && i < answer.length - 1) {
      inputRefs.current[i + 1]?.focus();
    } else if (e.key === "Enter") {
      if (done) doAdvanceRef.current();
    }
  };

  const handleHint = () => {
    if (done) return;
    const next = [...letters];
    const isFull = next.every((l) => l !== "");

    if (isFull) {
      // Đổi một chữ sai ngẫu nhiên thành đúng
      const wrongIdxs = next.reduce<number[]>((acc, l, i) => {
        if (normChar(l) !== answerNorm[i]) acc.push(i);
        return acc;
      }, []);
      if (wrongIdxs.length === 0) return;
      const pick = wrongIdxs[Math.floor(Math.random() * wrongIdxs.length)];
      next[pick] = answer[pick];
      setLetters(next);
      inputRefs.current[pick]?.focus();
    } else {
      // Điền vào ô trống đầu tiên
      const emptyIdx = next.findIndex((l) => l === "");
      if (emptyIdx === -1) return;
      next[emptyIdx] = answer[emptyIdx];
      setLetters(next);
      const nextEmpty = next.findIndex((l, i) => i > emptyIdx && l === "");
      inputRefs.current[nextEmpty !== -1 ? nextEmpty : emptyIdx]?.focus();
    }
  };

  const doAdvance = () => {
    if (hasAdvancedRef.current) return;
    hasAdvancedRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
    onAdvance(true);
  };

  useEffect(() => {
    handleHintRef.current = handleHint;
    doAdvanceRef.current = doAdvance;
  });

  useEffect(() => {
    if (!done || !autoNext) return;
    timerRef.current = setTimeout(
      () => doAdvanceRef.current(),
      AUTO_NEXT_DELAY,
    );
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, autoNext]);

  // Tự động focus sau khi chuyển
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (done) nextBtnRef.current?.focus();
  }, [done]);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.ctrlKey && e.code === "Space") {
        e.preventDefault();
        handleHintRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-8 px-6 text-center">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
            Nhập từ tiếng Anh có nghĩa là
          </p>
          <p className="text-2xl font-bold">{vocab.meaning}</p>
          {vocab.pronunciation && (
            <p className="text-sm text-muted-foreground">
              {vocab.pronunciation}
            </p>
          )}
          {vocab.exampleSentence && (
            <p className="text-sm italic text-muted-foreground mt-1">
              {vocab.exampleSentence.replace(
                new RegExp(vocab.word, "gi"),
                "_".repeat(vocab.word.length),
              )}
            </p>
          )}
          <p className="text-sm italic text-muted-foreground">
            {vocab.meaningExample}
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap justify-center gap-2">
        {letters.map((letter, i) => {
          const status = getStatus(i);
          return (
            <input
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              value={letter}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              maxLength={2}
              disabled={done}
              className={cn(
                "w-10 h-12 text-center text-lg font-bold uppercase rounded-md border-2 outline-none transition-all caret-transparent select-none",
                "focus:ring-2 focus:ring-primary/30",
                status === "empty" &&
                  "border-border bg-background focus:border-primary",
                status === "correct" &&
                  "border-success bg-success/15 text-success",
                status === "wrong" &&
                  "border-destructive bg-destructive/10 text-destructive",
                done && "cursor-default",
              )}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-between min-h-7">
        {!done && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleHint}
            className="ml-auto gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Lightbulb className="h-4 w-4" />
            Gợi ý
            <kbd className="ml-1 hidden sm:inline-flex items-center rounded border px-1 py-0.5 text-[10px] font-mono text-muted-foreground/60">
              Ctrl+Space
            </kbd>
          </Button>
        )}
      </div>

      {done && (
        <Button ref={nextBtnRef} onClick={doAdvance} className="w-full">
          Từ tiếp theo
          <kbd className="ml-2 hidden sm:inline-flex items-center rounded border border-primary-foreground/30 px-1 py-0.5 text-[10px] font-mono opacity-70">
            Space
          </kbd>
        </Button>
      )}
    </div>
  );
}

export function TypeMode({ vocabularies, onNext, onComplete }: TypeModeProps) {
  const [index, setIndex] = useState(0);
  const [autoNext, setAutoNext] = useState(false);
  const correctRef = useRef(0);
  const total = vocabularies.length;
  const vocab = vocabularies[index];

  const handleAdvance = (wasCorrect: boolean) => {
    if (wasCorrect) correctRef.current += 1;
    if (index + 1 >= total) {
      onNext?.(total);
      onComplete(correctRef.current, total);
    } else {
      onNext?.(index + 1);
      setIndex((i) => i + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end gap-2">
        <Label
          htmlFor="auto-next-type"
          className="text-sm text-muted-foreground cursor-pointer select-none"
        >
          Tự động chuyển
        </Label>
        <Switch
          id="auto-next-type"
          checked={autoNext}
          onCheckedChange={setAutoNext}
        />
      </div>
      <LetterInput
        key={vocab.id}
        vocab={vocab}
        isLast={index + 1 >= total}
        autoNext={autoNext}
        onAdvance={handleAdvance}
      />
    </div>
  );
}
