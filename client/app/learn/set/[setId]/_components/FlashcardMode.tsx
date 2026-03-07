"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IVocabulary } from "@/types/vocabularies";
import { speakByLang } from "@/lib/tts";
import FlashCard from "@/components/common/FlashCard";

interface FlashcardModeProps {
  vocabularies: IVocabulary[];
  onComplete: () => void;
}

export function FlashcardMode({
  vocabularies,
  onComplete,
}: FlashcardModeProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const total = vocabularies.length;
  const vocab = vocabularies[index];

  // Tự động phát âm khi hiển thị thẻ mới (chờ animation lật xong)
  useEffect(() => {
    const t = setTimeout(() => speakByLang(vocab.word, "en"), 200);
    return () => clearTimeout(t);
  }, [index, vocab.word]);

  const goNext = useCallback(() => {
    onComplete();
    if (index + 1 < total) {
      setFlipped(false);
      setTimeout(() => setIndex((i) => i + 1), 150);
    }
  }, [index, total, onComplete]);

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
      <FlashCard
        flipped={flipped}
        vocab={vocab}
        onFlip={() => setFlipped((f) => !f)}
      />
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
