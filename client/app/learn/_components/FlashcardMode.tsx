"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IVocabulary } from "@/app/types/vocabularies";
import { cn } from "@/lib/utils";
import { speakByLang } from "@/lib/tts";

interface FlashcardModeProps {
  vocabularies: IVocabulary[];
  language: string;
  onNext?: (completedCount: number) => void;
  onComplete: () => void;
}

export function FlashcardMode({
  vocabularies,
  language,
  onNext,
  onComplete,
}: FlashcardModeProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const total = vocabularies.length;
  const vocab = vocabularies[index];

  // Tự động phát âm khi hiển thị thẻ mới (chờ animation lật xong)
  useEffect(() => {
    const t = setTimeout(() => speakByLang(vocab.word, language), 200);
    return () => clearTimeout(t);
  }, [index, vocab.word, language]);

  const goNext = useCallback(() => {
    if (index + 1 >= total) {
      onNext?.(total);
      onComplete();
    } else {
      onNext?.(index + 1);
      setFlipped(false);
      setTimeout(() => setIndex((i) => i + 1), 150);
    }
  }, [index, total, onNext, onComplete]);

  const goPrev = useCallback(() => {
    if (index > 0) {
      setFlipped(false);
      setTimeout(() => setIndex((i) => i - 1), 150);
    }
  }, [index]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [goPrev, goNext]);

  return (
    <div className="flex flex-col items-center gap-8">
      <div
        className="w-full h-72 cursor-pointer [perspective:1200px]"
        onClick={() => setFlipped((f) => !f)}
      >
        <div
          className={cn(
            "relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]",
            flipped && "[transform:rotateY(180deg)]",
          )}
        >
          {/* Mặt trước*/}
          <Card className="absolute inset-0 flex flex-col [backface-visibility:hidden]">
            <CardContent className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
              <div className="flex items-center gap-2">
                <span className="text-4xl font-bold tracking-tight">
                  {vocab.word}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speakByLang(vocab.word, language);
                  }}
                  className="rounded-full p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
              {vocab.pronunciation && (
                <span className="text-muted-foreground text-sm">
                  {vocab.pronunciation}
                </span>
              )}
              {vocab.partOfSpeech && (
                <span className="text-xs italic text-muted-foreground/70">
                  {vocab.partOfSpeech}
                </span>
              )}
              <span className="mt-4 text-xs text-muted-foreground/50 select-none">
                Nhấn để xem nghĩa
              </span>
            </CardContent>
          </Card>

          {/* Mặt sau*/}
          <Card className="absolute inset-0 flex flex-col bg-primary/5 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <CardContent className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
              <p className="text-center text-2xl font-semibold">
                {vocab.meaning}
              </p>
              {vocab.exampleSentence && (
                <div className="w-full rounded-md border bg-background/60 px-4 py-2 text-sm space-y-1 text-center">
                  <p className="italic text-foreground/80">
                    {vocab.exampleSentence}
                  </p>
                  {vocab.meaningExample && (
                    <p className="text-muted-foreground">
                      {vocab.meaningExample}
                    </p>
                  )}
                </div>
              )}
              <span className="mt-4 text-xs text-muted-foreground/50 select-none">
                Nhấn để quay lại
              </span>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={goPrev}
          disabled={index === 0}
          title="Quay lại (←)"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>

        <span className="min-w-16 text-center text-sm text-muted-foreground">
          {index + 1} / {total}
        </span>

        <Button
          variant={index + 1 >= total ? "default" : "outline"}
          size="icon"
          onClick={goNext}
          title="Tiếp theo (→)"
        >
          {index + 1 >= total ? (
            <RotateCcw className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-5 w-5" />
          )}
        </Button>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground/60 select-none">
        <span className="flex items-center gap-1">
          <kbd className="inline-flex items-center rounded border px-1 py-0.5 font-mono">
            ←
          </kbd>
          Lùi
          <span className="text-muted-foreground/30">|</span>
          <kbd className="inline-flex items-center rounded border px-1 py-0.5 font-mono">
            →
          </kbd>
          Tiến
        </span>
        <span className="text-muted-foreground/30">|</span>
        <kbd className="inline-flex items-center rounded border px-1 py-0.5 font-mono">
          Space
        </kbd>
        Lật thẻ
      </div>
    </div>
  );
}
