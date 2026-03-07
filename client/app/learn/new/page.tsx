"use client";

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PriorityQueue } from "@/lib/min-heap";
import {
  useDistractorPool,
  useFinishLearningSession,
  useLearningWords,
  useMarkAsLearned,
} from "@/services/learn-vocabularies";
import { ILearningCard } from "@/types/learn-vocabulary";
import { LearningFlashcard, Rating } from "./_components/LearningFlashcard";
import { LearningQuiz } from "./_components/LearningQuiz";
import { PageSkeleton } from "./_components/PageSkeleton";
import { EmptyScreen } from "./_components/EmptyScreen";
import { DoneScreen } from "./_components/DoneScreen";
import {
  BLOCK_GAP,
  BLOCKS,
  calcMomentum,
  MASTERED_THRESHOLD,
  QUIZ_CORRECT_GAIN,
  QUIZ_CORRECT_PRIORITY,
  QUIZ_THRESHOLD,
  QUIZ_WRONG_GAIN,
  QUIZ_WRONG_PRIORITY,
  RATING_CONFIG,
  SCORE_MIN,
} from "./config";

type Phase = "flashcard" | "quiz";

interface WordState {
  card: ILearningCard;
  score: number;
  phase: Phase;
  priority: number;
  streak: number;
}

interface SessionState {
  initialized: boolean;
  current: WordState | null;
  activePool: ILearningCard[];
  totalWords: number;
  masteredCount: number;
}

type SessionAction =
  | { type: "INIT"; first: WordState | null; words: ILearningCard[] }
  | { type: "SET_CURRENT"; next: WordState | null }
  | { type: "MASTER"; vocabularyId: number };

function sessionReducer(s: SessionState, a: SessionAction): SessionState {
  switch (a.type) {
    case "INIT":
      return {
        initialized: true,
        current: a.first,
        activePool: a.words,
        totalWords: a.words.length,
        masteredCount: 0,
      };
    case "SET_CURRENT":
      return { ...s, current: a.next };
    case "MASTER":
      return {
        ...s,
        masteredCount: s.masteredCount + 1,
      };
  }
}

const initSession: SessionState = {
  initialized: false,
  current: null,
  activePool: [],
  totalWords: 0,
  masteredCount: 0,
};

export default function LearnNewPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setId = searchParams.get("setId")
    ? Number(searchParams.get("setId"))
    : undefined;

  const { data: words, isLoading } = useLearningWords(setId);
  const { mutate: markAsLearned } = useMarkAsLearned();
  const { mutate: finishSession } = useFinishLearningSession();

  const newCardIds = useMemo(() => (words ?? []).map((w) => w.id), [words]);
  const { data: extraDistractors } = useDistractorPool(newCardIds);

  const heapRef = useRef<PriorityQueue<WordState>>(new PriorityQueue());
  /** Từ đã được giới thiệu (dequeue lần đầu) – dùng để nhận biết khi nào unlock block tiếp */
  const seenIdsRef = useRef<Set<number>>(new Set());
  /** Hàng chờ các từ chưa được đưa vào heap (chờ unlock) */
  const pendingRef = useRef<ILearningCard[]>([]);
  const [session, dispatch] = useReducer(sessionReducer, initSession);
  const { initialized, current, activePool, totalWords, masteredCount } =
    session;

  const [autoNext, setAutoNext] = useState(false);
  const handleAutoNextChange = (enabled: boolean) => {
    setAutoNext(enabled);
  };

  // Merge từ mới đang học + từ quen từ progress (đảm bảo luôn đủ 4 đáp án)
  // Dedup theo id và theo word – tránh 2 option trùng word từ bộ khác nhau
  const fullPool = useMemo(() => {
    const seenIds = new Set(activePool.map((v) => v.id));
    const seenWords = new Set(activePool.map((v) => v.word.toLowerCase()));
    const extra = (extraDistractors ?? []).filter((v) => {
      if (seenIds.has(v.id)) return false;
      const w = v.word.toLowerCase();
      if (seenWords.has(w)) return false;
      seenWords.add(w);
      return true;
    });
    return [...activePool, ...extra] as ILearningCard[];
  }, [activePool, extraDistractors]);
  useEffect(() => {
    if (!words) return;
    const q = new PriorityQueue<WordState>();

    // Chỉ đưa block đầu tiên vào heap; các block sau chờ unlock
    const firstBatch = words.slice(0, BLOCKS);
    const rest = words.slice(BLOCKS);

    firstBatch.forEach((card) =>
      q.enqueue(
        { card, score: 0, phase: "flashcard", priority: 0, streak: 0 },
        0,
      ),
    );

    heapRef.current = q;
    seenIdsRef.current = new Set();
    pendingRef.current = [...rest];

    const first = firstBatch.length > 0 ? (q.dequeue() ?? null) : null;
    if (first) seenIdsRef.current.add(first.card.id);

    dispatch({ type: "INIT", first, words });
  }, [words]);

  /**
   * Lấy từ tiếp theo từ heap.
   * - Anti-consecutive: nếu top heap trùng với từ vừa làm, hoán đổi xuống sau.
   * - Batch unlock: khi thấy đủ BLOCKS từ mới → đưa block tiếp theo vào heap.
   */
  const advanceToNext = (excludeId?: number) => {
    let next = heapRef.current.dequeue() ?? null;

    // Anti-consecutive: nếu từ vừa hiện bị lấy lại ngay, đẩy xuống sau 1 vị trí
    if (
      next &&
      excludeId &&
      next.card.id === excludeId &&
      !heapRef.current.isEmpty()
    ) {
      const skipped = next;
      next = heapRef.current.dequeue() ?? null;
      // Tăng nhỏ priority của từ bị bỏ qua để nó không leo lên đầu ngay lập tức
      heapRef.current.enqueue(skipped, skipped.priority + 1);
    }

    // Batch unlock: lần đầu tiên gặp từ này
    if (next && !seenIdsRef.current.has(next.card.id)) {
      seenIdsRef.current.add(next.card.id);
      const seen = seenIdsRef.current.size;
      // Khi thấy đủ 1 block mới → unlock block tiếp theo
      if (seen % BLOCKS === 0 && pendingRef.current.length > 0) {
        const batchIndex = Math.floor(seen / BLOCKS);
        const nextBatch = pendingRef.current.splice(0, BLOCKS);
        nextBatch.forEach((card) =>
          heapRef.current.enqueue(
            {
              card,
              score: 0,
              phase: "flashcard",
              priority: batchIndex * BLOCK_GAP,
              streak: 0,
            },
            batchIndex * BLOCK_GAP,
          ),
        );
      }
    }

    dispatch({ type: "SET_CURRENT", next });
  };

  const masterWord = (card: ILearningCard) => {
    markAsLearned({ vocabularyId: card.id });
    dispatch({ type: "MASTER", vocabularyId: card.id });
  };

  const handleRate = (rating: Rating) => {
    if (!current) return;

    const { gain, priority } = RATING_CONFIG[rating];
    const isForget = rating === "forget";
    const newStreak = isForget
      ? Math.floor(current.streak / 2)
      : current.streak + 1;
    const momentum = calcMomentum(current.streak); // dùng streak hiện tại trước khi tăng
    const finalGain = isForget ? 0 : Math.round(gain * momentum);
    // priority ÷ momentum: streak cao → tăng priority ít hơn → hội tụ sớm về quiz
    const priorityDelta = isForget
      ? priority
      : Math.max(1, Math.round(priority / momentum));
    const newScore = current.score + finalGain;
    const newPriority = current.priority + priorityDelta;
    const newPhase = newScore >= QUIZ_THRESHOLD ? "quiz" : "flashcard";

    heapRef.current.enqueue(
      {
        card: current.card,
        score: newScore,
        phase: newPhase,
        priority: newPriority,
        streak: newStreak,
      },
      newPriority,
    );

    advanceToNext(current.card.id);
  };

  const handleQuizResult = (isCorrect: boolean) => {
    if (!current) return;

    if (isCorrect) {
      const newStreak = isCorrect
        ? current.streak + 1
        : Math.floor(current.streak / 2);
      const momentum = calcMomentum(current.streak);
      const newScore = current.score + Math.round(QUIZ_CORRECT_GAIN * momentum);
      const priorityDelta = Math.max(
        1,
        Math.round(QUIZ_CORRECT_PRIORITY / momentum),
      );
      const newPriority = current.priority + priorityDelta;
      const newPhase = newScore >= QUIZ_THRESHOLD ? "quiz" : "flashcard";
      if (newScore >= MASTERED_THRESHOLD) {
        masterWord(current.card);
      } else {
        heapRef.current.enqueue(
          {
            card: current.card,
            score: newScore,
            phase: newPhase,
            priority: newPriority,
            streak: newStreak,
          },
          newPriority,
        );
      }
    } else {
      heapRef.current.enqueue(
        {
          card: current.card,
          score: Math.max(SCORE_MIN, current.score + QUIZ_WRONG_GAIN),
          phase: "quiz",
          priority: current.priority + QUIZ_WRONG_PRIORITY,
          streak: Math.floor(current.streak / 2),
        },
        QUIZ_WRONG_PRIORITY,
      );
    }
    advanceToNext(current.card.id);
  };

  if (isLoading || !initialized) return <PageSkeleton />;
  if (words?.length === 0)
    return <EmptyScreen onBack={() => router.push("/learn")} />;
  if (!current)
    return (
      <DoneScreen
        mastered={masteredCount}
        total={totalWords}
        onBack={() => {
          finishSession();
          router.push("/learn");
        }}
      />
    );

  const progressPct = Math.round((masteredCount / totalWords) * 100);

  return (
    <main className="container mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/learn")}
          className="shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Đã học thuộc{" "}
              <span className="font-semibold text-foreground">
                {masteredCount}
              </span>{" "}
              / {totalWords} từ
            </span>
            <span>{progressPct}%</span>
          </div>
          <Progress value={progressPct} className="h-2" />
        </div>
      </div>

      {current.phase === "flashcard" ? (
        <LearningFlashcard
          key={`fc-${current.card.id}-${current.score}`}
          card={current.card}
          score={current.score}
          streak={current.streak}
          totalWords={totalWords}
          masteredCount={masteredCount}
          onRate={handleRate}
        />
      ) : (
        <LearningQuiz
          key={`qz-${current.card.id}-${current.score}`}
          card={current.card}
          pool={fullPool}
          onResult={handleQuizResult}
          autoNext={autoNext}
          onAutoNextChange={handleAutoNextChange}
        />
      )}
    </main>
  );
}
