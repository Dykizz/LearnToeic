import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { speakByLang } from "@/lib/tts";
import { IVocabulary } from "@/types/vocabularies";
import { Volume2 } from "lucide-react";

interface QuizCardProps {
  vocab: IVocabulary;
  options: IVocabulary[];
  isQuestionMeaning: boolean;
  onSelectOption: (selectedId: number) => void;
  selectedOpt?: number | null;
}
export default function QuizCard({
  vocab,
  isQuestionMeaning,
  options,
  selectedOpt = null,
  onSelectOption,
}: QuizCardProps) {
  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-8 px-6 text-center">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
            {isQuestionMeaning ? "Nghĩa của từ" : "Từ có nghĩa"}
          </p>
          <div className="flex items-center justify-center">
            <p className="text-3xl font-bold">
              {isQuestionMeaning ? vocab.meaning : vocab.word}
            </p>

            <button
              onClick={() => speakByLang(vocab.word, "en")}
              className="rounded-full p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              aria-label="Phát âm"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

          {isQuestionMeaning && (
            <p className="text-sm text-muted-foreground">
              {vocab.pronunciation}
            </p>
          )}
          {isQuestionMeaning && (
            <p className="text-xs italic text-muted-foreground/70">
              {vocab.partOfSpeech}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {options.map((opt) => {
          const isSelected = selectedOpt === opt.id;
          const isAnswer = opt.id === vocab.id;
          const optionText = isQuestionMeaning ? opt.word : opt.meaning;
          return (
            <button
              key={opt.id}
              onClick={() => onSelectOption(opt.id)}
              disabled={selectedOpt !== null}
              className={cn(
                "w-full rounded-lg border px-4 py-3 text-left text-sm font-medium transition-all",
                !selectedOpt &&
                  "hover:border-primary/40 hover:bg-primary/5 cursor-pointer",

                selectedOpt &&
                  isAnswer &&
                  "border-success bg-success/10 text-success",
                isSelected &&
                  !isAnswer &&
                  "border-destructive bg-destructive/10 text-destructive",
                selectedOpt && !isAnswer && "opacity-50",
              )}
            >
              <span className="line-clamp-2">{optionText}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
