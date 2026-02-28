"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { IVocabulary } from "@/app/types/vocabularies";
import { cn } from "@/lib/utils";
import { speakEnglish } from "@/lib/tts";

export const CEFR: Record<number, { label: string; className: string }> = {
  1: { label: "A1", className: "bg-success/15 text-success border-success/30" },
  2: { label: "A2", className: "bg-success/25 text-success border-success/40" },
  3: { label: "B1", className: "bg-warning/15 text-warning border-warning/30" },
  4: { label: "B2", className: "bg-warning/25 text-warning border-warning/40" },
  5: {
    label: "C1",
    className: "bg-destructive/15 text-destructive border-destructive/30",
  },
  6: {
    label: "C2",
    className: "bg-destructive/25 text-destructive border-destructive/40",
  },
};

interface VocabularyCardProps {
  vocab: IVocabulary;
  index: number;
}

export function VocabularyCard({ vocab, index }: VocabularyCardProps) {
  const [flipped, setFlipped] = useState(false);
  const cefr = CEFR[vocab.difficulty] ?? CEFR[1];

  return (
    <div
      className="h-28 cursor-pointer  [perspective:1000px]"
      onClick={() => setFlipped((f) => !f)}
    >
      <div
        className={cn(
          "relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]",
          flipped && "[transform:rotateY(180deg)]",
        )}
      >
        {/* Mặt trước */}
        <Card className="absolute inset-0 hover:bg-primary/5 overflow-hidden [backface-visibility:hidden]">
          <CardContent className="flex h-full items-center gap-4 p-4">
            <span className="shrink-0 w-8 text-center text-sm font-medium text-muted-foreground">
              {index + 1}
            </span>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight truncate">
                  {vocab.word}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speakEnglish(vocab.word);
                  }}
                  className="shrink-0 rounded-full p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  aria-label="Phát âm"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </div>
              {vocab.pronunciation && (
                <span className="text-xs text-muted-foreground">
                  {vocab.pronunciation}
                </span>
              )}
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <Badge
                variant="outline"
                className={cn("text-xs font-semibold", cefr.className)}
              >
                {cefr.label}
              </Badge>
              {vocab.partOfSpeech && (
                <span className="text-xs italic text-muted-foreground">
                  {vocab.partOfSpeech}
                </span>
              )}
            </div>

            <span className="shrink-0 text-[11px] text-muted-foreground/50 select-none hidden sm:block">
              Nhấn để xem nghĩa →
            </span>
          </CardContent>
        </Card>

        {/* Mặt sau */}
        <Card className="absolute inset-0 overflow-hidden bg-primary/5 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <CardContent className="flex h-full items-center gap-4 p-4">
            <span className="shrink-0 w-8 text-center text-sm font-medium text-muted-foreground">
              {index + 1}
            </span>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-semibold leading-snug">
                {vocab.meaning}
              </span>
              {vocab.exampleSentence && (
                <span className="text-xs italic text-muted-foreground line-clamp-1">
                  {vocab.exampleSentence}
                </span>
              )}
              {vocab.meaningExample && (
                <span className="text-xs text-muted-foreground line-clamp-1">
                  {vocab.meaningExample}
                </span>
              )}
            </div>

            <span className="shrink-0 text-[11px] text-muted-foreground/50 select-none hidden sm:block">
              ← Nhấn để quay lại
            </span>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
