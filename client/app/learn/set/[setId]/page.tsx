"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useVocabularySetDetail } from "@/services/vocabularies";
import { LearnHeader, LearnMode } from "./_components/LearnHeader";
import { FlashcardMode } from "./_components/FlashcardMode";
import { QuizMode } from "./_components/QuizMode";
import { TypeMode } from "./_components/TypeMode";
import { ResultScreen } from "./_components/ResultScreen";

export default function LearnPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();

  const setId = Number(params.setId);
  const rawMode = searchParams.get("mode") ?? "flashcard";
  const mode: LearnMode =
    rawMode === "quiz" || rawMode === "type" ? rawMode : "flashcard";

  const { data: set, isLoading, isError } = useVocabularySetDetail(setId);

  const [current, setCurrent] = useState(0);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    setCurrent(0);
    setDone(false);
    setScore({ correct: 0, total: 0 });
  }, [setId, mode]);

  const handleComplete = (correct = 0, total = 0) => {
    setScore({ correct, total });
    setDone(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b px-4 py-3">
          <div className="mx-auto max-w-3xl flex items-center justify-between">
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <div className="mx-auto mt-3 max-w-3xl">
            <Skeleton className="h-1.5 w-full rounded-full" />
          </div>
        </div>
        <div className="mx-auto max-w-3xl px-4 py-10 space-y-4">
          <Skeleton className="h-72 w-full rounded-lg" />
          <div className="flex justify-center gap-4">
            <Skeleton className="h-9 w-9 rounded-md" />
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-9 w-9 rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !set) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-muted-foreground">Không tìm thấy bộ từ vựng.</p>
          <button
            className="text-sm text-primary underline"
            onClick={() => router.push("/vocabularies")}
          >
            Quay về trang từ vựng
          </button>
        </div>
      </div>
    );
  }

  const vocabs = set.vocabularies;
  const total = vocabs.length;

  return (
    <div className="min-h-screen bg-background">
      <LearnHeader
        mode={mode}
        setName={set.name}
        current={done ? total : current}
        total={total}
        onBack={() => router.push(`/vocabularies/${setId}`)}
      />

      <div className="mx-auto max-w-3xl px-4 py-10">
        {done ? (
          <ResultScreen
            mode={mode}
            correct={score.correct}
            total={score.total || total}
            setId={setId}
          />
        ) : mode === "flashcard" ? (
          <FlashcardMode
            vocabularies={vocabs}
            language={set.language}
            onNext={(n) => setCurrent(n)}
            onComplete={() => handleComplete(0, total)}
          />
        ) : mode === "quiz" ? (
          <QuizMode
            vocabularies={vocabs}
            language={set.language}
            onNext={(n) => setCurrent(n)}
            onComplete={(correct, total) => handleComplete(correct, total)}
          />
        ) : (
          <TypeMode
            vocabularies={vocabs}
            onNext={(n) => setCurrent(n)}
            onComplete={(correct, total) => handleComplete(correct, total)}
          />
        )}
      </div>
    </div>
  );
}
