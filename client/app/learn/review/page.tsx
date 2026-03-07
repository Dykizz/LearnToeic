"use client";

/**
 * PHIÊN ÔN TẬP
 * 1. Chỉ dùng quiz (không flashcard).
 * 2. submitReview() chỉ gọi DUY NHẤT 1 lần cho lần đầu trả lời đúng/sai.
 * 3. Hàng đợi ưu tiên (min-heap) giống trang học từ mới.
 * 4. Từ đạt MASTERED_THRESHOLD → rời khỏi hàng đợi (hoàn thành).
 * 5. Sai → đưa về cuối theo QUIZ_WRONG_PRIORITY để ôn lại.
 */

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PriorityQueue } from "@/lib/min-heap";
import {
  useDistractorPool,
  useReviewToday,
  useSubmitReview,
} from "@/services/learn-vocabularies";
import { ILearningCard, IReviewCard } from "@/types/learn-vocabulary";
import { PageSkeleton } from "../new/_components/PageSkeleton";
import { EmptyScreen } from "../new/_components/EmptyScreen";
import { LearningQuiz } from "../new/_components/LearningQuiz";
import { ReviewResultScreen } from "./_components/ReviewResultScreen";
import {
  BLOCK_GAP,
  BLOCKS,
  calcMomentum,
  MASTERED_THRESHOLD,
  QUIZ_CORRECT_GAIN,
  QUIZ_CORRECT_PRIORITY,
  QUIZ_WRONG_GAIN,
  QUIZ_WRONG_PRIORITY,
  SCORE_MIN,
} from "../new/config";

interface WordState {
  card: IReviewCard;
  score: number;
  priority: number;
  streak: number;
}

interface SessionState {
  initialized: boolean;
  current: WordState | null;
  totalWords: number;
  submittedIds: Set<number>;
  wrongIds: Set<number>;
  correctCount: number;
}

type SessionAction =
  | { type: "INIT"; first: WordState | null; total: number }
  | {
      type: "ADVANCE";
      next: WordState | null;
      vocabularyId: number;
      isCorrect: boolean;
      isFirstTime: boolean;
    }
  | { type: "RETRY"; first: WordState | null; total: number };

function sessionReducer(s: SessionState, a: SessionAction): SessionState {
  switch (a.type) {
    case "INIT":
      return {
        initialized: true,
        current: a.first,
        totalWords: a.total,
        submittedIds: new Set(),
        wrongIds: new Set(),
        correctCount: 0,
      };
    case "ADVANCE": {
      const newSubmitted = new Set(s.submittedIds);
      const newWrong = new Set(s.wrongIds);
      let newCorrect = s.correctCount;
      if (a.isFirstTime) {
        newSubmitted.add(a.vocabularyId);
        if (a.isCorrect) newCorrect += 1;
        else newWrong.add(a.vocabularyId);
      }
      return {
        ...s,
        current: a.next,
        submittedIds: newSubmitted,
        wrongIds: newWrong,
        correctCount: newCorrect,
      };
    }
    case "RETRY":
      return { ...s, current: a.first, totalWords: a.total };
  }
}

const initState: SessionState = {
  initialized: false,
  current: null,
  totalWords: 0,
  submittedIds: new Set(),
  wrongIds: new Set(),
  correctCount: 0,
};

export default function ReviewPage() {
  const router = useRouter();
  const { data: cards, isLoading } = useReviewToday();
  const { mutate: submitReview } = useSubmitReview();
  const [state, dispatch] = useReducer(sessionReducer, initState);
  const [autoNext, setAutoNext] = useState(false);
  const heapRef = useRef<PriorityQueue<WordState>>(new PriorityQueue());

  useEffect(() => {
    if (!cards || state.initialized) return;
    const q = new PriorityQueue<WordState>();
    cards.forEach((card, idx) =>
      q.enqueue(
        { card, score: 0, priority: 0, streak: 0 },
        Math.floor(idx / BLOCKS) * BLOCK_GAP,
      ),
    );
    heapRef.current = q;
    const first = cards.length > 0 ? (q.dequeue() ?? null) : null;
    dispatch({ type: "INIT", first, total: cards.length });
  }, [cards, state.initialized]);

  const reviewCardIds = useMemo(() => (cards ?? []).map((c) => c.id), [cards]);
  const { data: extraDistractors } = useDistractorPool(reviewCardIds);

  const pool = useMemo<ILearningCard[]>(() => {
    const fromCards = (cards ?? []) as unknown as ILearningCard[];
    const seenIds = new Set(fromCards.map((v) => v.id));
    const seenWords = new Set(fromCards.map((v) => v.word.toLowerCase()));
    const fromExtra = (extraDistractors ?? []).filter((v) => {
      if (seenIds.has(v.id)) return false;
      const w = v.word.toLowerCase();
      if (seenWords.has(w)) return false;
      seenWords.add(w);
      return true;
    }) as unknown as ILearningCard[];
    return [...fromCards, ...fromExtra];
  }, [cards, extraDistractors]);

  const handleResult = (isCorrect: boolean) => {
    const { current, submittedIds } = state;
    if (!current) return;

    const isFirstTime = !submittedIds.has(current.card.id);
    if (isFirstTime) {
      submitReview({ vocabularyId: current.card.id, isCorrect });
    }

    if (isCorrect) {
      const newStreak = current.streak + 1;
      const momentum = calcMomentum(current.streak);
      const newScore = current.score + Math.round(QUIZ_CORRECT_GAIN * momentum);
      const priorityDelta = Math.max(
        1,
        Math.round(QUIZ_CORRECT_PRIORITY / momentum),
      );
      const newPriority = current.priority + priorityDelta;
      // Chỉ đưa lại vào hàng đợi nếu chưa đạt ngưỡng thành thạo
      if (newScore < MASTERED_THRESHOLD) {
        heapRef.current.enqueue(
          {
            card: current.card,
            score: newScore,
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
          priority: current.priority + QUIZ_WRONG_PRIORITY,
          streak: Math.floor(current.streak / 2),
        },
        current.priority + QUIZ_WRONG_PRIORITY,
      );
    }

    let nextItem = heapRef.current.dequeue() ?? null;
    if (
      nextItem &&
      nextItem.card.id === current.card.id &&
      !heapRef.current.isEmpty()
    ) {
      const skipped = nextItem;
      nextItem = heapRef.current.dequeue() ?? null;
      heapRef.current.enqueue(skipped, skipped.priority + 1);
    }

    dispatch({
      type: "ADVANCE",
      next: nextItem,
      vocabularyId: current.card.id,
      isCorrect,
      isFirstTime,
    });
  };

  const handleRetryWrong = () => {
    const wrongCards = (cards ?? []).filter((c) => state.wrongIds.has(c.id));
    const q = new PriorityQueue<WordState>();
    wrongCards.forEach((card, idx) =>
      q.enqueue(
        { card, score: 0, priority: 0, streak: 0 },
        Math.floor(idx / BLOCKS) * BLOCK_GAP,
      ),
    );
    heapRef.current = q;
    const first = q.dequeue() ?? null;
    dispatch({ type: "RETRY", first, total: wrongCards.length });
  };

  if (isLoading || !state.initialized) return <PageSkeleton />;
  if (!cards || cards.length === 0)
    return <EmptyScreen onBack={() => router.push("/learn")} />;

  if (!state.current)
    return (
      <ReviewResultScreen
        correct={state.correctCount}
        total={state.totalWords}
        hasWrong={state.wrongIds.size > 0}
        onReviewWrong={handleRetryWrong}
        onBack={() => router.push("/learn")}
      />
    );

  const progressPct = Math.round(
    (state.submittedIds.size / state.totalWords) * 100,
  );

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
              Đã ôn{" "}
              <span className="font-semibold text-foreground">
                {state.submittedIds.size}
              </span>{" "}
              / {state.totalWords} từ
            </span>
            <span>{progressPct}%</span>
          </div>
          <Progress value={progressPct} className="h-2" />
        </div>
      </div>

      <LearningQuiz
        key={`${state.current.card.id}-${state.current.score}`}
        card={state.current.card as unknown as ILearningCard}
        pool={pool}
        onResult={handleResult}
        autoNext={autoNext}
        onAutoNextChange={setAutoNext}
      />
    </main>
  );
}
