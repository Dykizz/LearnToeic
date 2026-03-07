"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ILearningCard } from "@/types/learn-vocabulary";
import { speakByLang } from "@/lib/tts";
import { cn } from "@/lib/utils";
import FlashCard from "@/components/common/FlashCard";

export type Rating = "forget" | "hard" | "normal" | "easy";

interface Props {
  card: ILearningCard;
  score: number;
  streak: number;
  totalWords: number;
  masteredCount: number;
  onRate: (rating: Rating) => void;
}

const RATINGS: { key: Rating; label: string; color: string }[] = [
  {
    key: "forget",
    label: "Quên",
    color: "border-destructive text-destructive hover:bg-destructive/10",
  },
  {
    key: "hard",
    label: "Khó",
    color: "border-warning text-warning hover:bg-warning/10",
  },
  {
    key: "normal",
    label: "Bình thường",
    color: "border-primary text-primary hover:bg-primary/10",
  },
  {
    key: "easy",
    label: "Dễ",
    color: "border-success text-success hover:bg-success/10",
  },
];

export function LearningFlashcard({ card, onRate }: Props) {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => speakByLang(card.word, "en"), 200);
    return () => clearTimeout(t);
  }, [card.word]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        const idx = ["1", "2", "3", "4"].indexOf(e.key);
        if (idx !== -1) {
          e.preventDefault();
          onRate(RATINGS[idx].key);
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [flipped, onRate]);

  return (
    <div className="flex flex-col gap-6">
      <FlashCard
        flipped={flipped}
        vocab={card}
        language="en"
        onFlip={() => setFlipped((f) => !f)}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 transition-opacity duration-300">
        {RATINGS.reverse().map(({ key, label, color }) => {
          return (
            <Button
              key={key}
              variant="outline"
              className={cn(
                "flex flex-col gap-0.5 h-auto py-2 cursor-pointer",
                color,
              )}
              onClick={() => {
                onRate(key);
              }}
            >
              <span className="font-semibold text-sm">{label}</span>
            </Button>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground/50 select-none">
        <kbd className="inline-flex items-center rounded border px-1 py-0.5 font-mono">
          Space
        </kbd>
        Lật thẻ
        {flipped && (
          <>
            <span className="text-muted-foreground/30">|</span>
            <kbd className="inline-flex items-center rounded border px-1 py-0.5 font-mono">
              1-4
            </kbd>
            Đánh giá
          </>
        )}
      </div>
    </div>
  );
}
