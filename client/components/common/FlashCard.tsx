import { Volume2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { IVocabulary } from "@/types/vocabularies";
import { speakByLang } from "@/lib/tts";
import { cn } from "@/lib/utils";
interface FlashCardProps {
  vocab: IVocabulary;
  flipped: boolean;
  onFlip: () => void;
}

export default function FlashCard({
  vocab,
  flipped,
  onFlip,
}: FlashCardProps) {
  return (
    <div
      className="w-full h-72 cursor-pointer [perspective:1200px]"
      onClick={onFlip}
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
                  speakByLang(vocab.word, "en");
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
  );
}
