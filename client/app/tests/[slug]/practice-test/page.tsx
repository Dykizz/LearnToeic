"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePracticeTest } from "@/services/test";
import { PartSkill, type IQuestionGroup, type ITestPart } from "@/types/test";
import { Card, CardContent } from "@/components/ui/card";
import { TestFooter } from "./_components/TestFooter";
import { TestHeader } from "./_components/TestHeader";
import { LeftPromptCard } from "./_components/LeftPromptCard";
import {
  EmptyRightQuestionCard,
  RightQuestionCard,
} from "./_components/RightQuestionCard";
import { PartIntroCard } from "./_components/PartIntroCard";
import { FullTestSkeleton } from "./_components/FullTestSkeleton";
import { ResumeSessionPrompt } from "./_components/ResumeSessionPrompt";
import type { NavigatorPartSection } from "./_components/NavigatorQuestion";
import { usePracticeSession } from "@/hooks/use-practice-session";

const DEFAULT_DURATION_SECONDS = 2 * 60 * 60;

type FlatGroup = {
  part: ITestPart;
  group: IQuestionGroup;
  startQuestionNumber: number;
  endQuestionNumber: number;
  questionIds: number[];
};

type IntroState = { type: "part"; part: ITestPart } | null;

export default function FullTestPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const searchParams = useSearchParams();

  const selectedPartNumbers = useMemo<Set<number>>(() => {
    const raw = searchParams.get("parts");
    if (!raw) return new Set();
    return new Set(
      raw
        .split(",")
        .map(Number)
        .filter((n) => !isNaN(n) && n > 0),
    );
  }, [searchParams]);

  const testDurationSeconds = useMemo(() => {
    const raw = searchParams.get("duration");
    const parsed = raw ? parseInt(raw, 10) : NaN;
    return !isNaN(parsed) && parsed > 0 ? parsed : DEFAULT_DURATION_SECONDS;
  }, [searchParams]);

  const {
    session,
    hasExistingSession,
    currentGroupIndex,
    jumpToGroup,
    goPrevGroup,
    goNextGroup,
    markedByQuestionId,
    setAnswer,
    setFlaggedForQuestions,
    tickTimer,
    clearSession,
  } = usePracticeSession(slug, Array.from(selectedPartNumbers));

  const { data, isLoading, isError } = usePracticeTest(slug, {
    parts: Array.from(selectedPartNumbers),
  });

  // ─── Timer initial seconds ────────────────────────────────────────────────
  // Tính 1 lần lúc mount: resume → dùng thời gian còn lại, fresh → dùng URL param
  const [timerInitialSeconds, setTimerInitialSeconds] = useState(() =>
    hasExistingSession && session.remainingSeconds > 0
      ? session.remainingSeconds
      : testDurationSeconds,
  );

  // ─── Resume prompt ────────────────────────────────────────────────────────
  const [resumePrompt, setResumePrompt] = useState(hasExistingSession);
  // Sau khi user chọn "Tiếp tục", cần setup seen parts khi flatGroups sẵn sàng
  const [shouldSetupResume, setShouldSetupResume] = useState(false);
  const resumeSetupDone = useRef(false);

  const handleResume = useCallback(() => {
    setShouldSetupResume(true);
    setResumePrompt(false);
  }, []);

  const handleRestart = useCallback(() => {
    clearSession();
    setTimerInitialSeconds(testDurationSeconds);
    setResumePrompt(false);
  }, [clearSession, testDurationSeconds]);

  // ─── Navigator ────────────────────────────────────────────────────────────
  const [isNavOpen, setIsNavOpen] = useState(false);
  const handleToggleNav = useCallback(() => setIsNavOpen((prev) => !prev), []);

  // ─── Part intro ───────────────────────────────────────────────────────────
  const [intro, setIntro] = useState<IntroState>(null);
  const seenPartIds = useRef<Set<number>>(new Set());
  const [timerStarted, setTimerStarted] = useState(false);

  // ─── flatGroups ───────────────────────────────────────────────────────────
  const flatGroups = useMemo(() => {
    if (!data) return [] as FlatGroup[];
    const raw = [...data.parts]
      .sort((a, b) => a.ordering - b.ordering)
      .filter(
        (part) =>
          selectedPartNumbers.size === 0 ||
          selectedPartNumbers.has(part.partNumber),
      )
      .flatMap((part) =>
        [...part.groups]
          .map((group) => ({
            ...group,
            questions: [...group.questions].sort(
              (a, b) => a.ordering - b.ordering,
            ),
          }))
          .sort((a, b) => a.ordering - b.ordering)
          .filter((group) => group.questions.length > 0)
          .map((group) => ({ part, group })),
      );

    let counter = 1;
    return raw.map(({ part, group }) => {
      const startQuestionNumber = counter;
      const endQuestionNumber = counter + group.questions.length - 1;
      counter += group.questions.length;
      return {
        part,
        group,
        startQuestionNumber,
        endQuestionNumber,
        questionIds: group.questions.map((q) => q.id),
      };
    });
  }, [data, selectedPartNumbers]);

  // ─── Resume setup ─────────────────────────────────────────────────────────
  // Chạy khi user bấm "Tiếp tục" + flatGroups đã sẵn sàng.
  // session.answers, session.currentGroupIndex đã restore tự động từ localStorage
  // → chỉ cần mark seen parts + clear intro + start timer.
  useEffect(() => {
    if (!shouldSetupResume || flatGroups.length === 0) return;
    if (resumeSetupDone.current) return;
    resumeSetupDone.current = true;

    const savedIndex = Math.min(
      session.currentGroupIndex,
      flatGroups.length - 1,
    );
    // Mark tất cả part đã đi qua là seen → không hiện intro lại
    flatGroups.slice(0, savedIndex + 1).forEach((fg) => {
      seenPartIds.current.add(fg.part.id);
    });

    setIntro(null); // clear intro Part 1 có thể đã bị set trước đó
    setTimerStarted(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldSetupResume, flatGroups]);

  // ─── Active group ─────────────────────────────────────────────────────────
  const boundedGroupIndex = Math.min(
    currentGroupIndex,
    Math.max(flatGroups.length - 1, 0),
  );
  const activeGroup = flatGroups[boundedGroupIndex] ?? flatGroups[0];
  const currentPart = activeGroup?.part;
  const currentGroup = activeGroup?.group;

  // ─── Detect part mới → show intro ────────────────────────────────────────
  useEffect(() => {
    if (!currentPart) return;
    if (seenPartIds.current.has(currentPart.id)) return;
    seenPartIds.current.add(currentPart.id);
    if (currentPart.instructions || currentPart.instructionAudioUrl) {
      setIntro({ type: "part", part: currentPart });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPart?.id]);

  const handleDismissIntro = useCallback(() => {
    setIntro(null);
    setTimerStarted(true);
  }, []);

  // ─── Derived ─────────────────────────────────────────────────────────────
  const totalQuestions = data?.totalQuestions ?? 0;
  const sectionLabel =
    currentPart?.skill === PartSkill.READING ? "Reading" : "Listening";
  const questionRangeLabel =
    activeGroup?.startQuestionNumber === activeGroup?.endQuestionNumber
      ? `${activeGroup?.startQuestionNumber ?? "-"}`
      : `${activeGroup?.startQuestionNumber ?? "-"}-${activeGroup?.endQuestionNumber ?? "-"}`;

  const answeredCount = useMemo(
    () => Object.keys(session.answers).length,
    [session.answers],
  );

  const isCurrentMarked =
    activeGroup?.questionIds.some((id) => markedByQuestionId[id] === true) ??
    false;

  const totalMarked = session.flagged.length;

  const partSections = useMemo<NavigatorPartSection[]>(() => {
    const map = new Map<number, NavigatorPartSection>();
    flatGroups.forEach((fg, groupIndex) => {
      const partId = fg.part.id;
      if (!map.has(partId)) {
        map.set(partId, {
          partId,
          partNumber: fg.part.partNumber,
          skill: fg.part.skill,
          questions: [],
        });
      }
      const section = map.get(partId)!;
      fg.questionIds.forEach((qId, i) => {
        section.questions.push({
          questionNumber: fg.startQuestionNumber + i,
          groupIndex,
          answered: Boolean(session.answers[qId]),
          marked: markedByQuestionId[qId] === true,
        });
      });
    });
    return Array.from(map.values()).sort((a, b) => a.partNumber - b.partNumber);
  }, [flatGroups, session.answers, markedByQuestionId]);

  const canPrev = boundedGroupIndex > 0;
  const canNext = boundedGroupIndex < flatGroups.length - 1;

  // ─── Callbacks ───────────────────────────────────────────────────────────

  const handleSelect = useCallback(
    (questionId: number, optionKey: string) => {
      setAnswer(questionId, optionKey as "A" | "B" | "C" | "D");
    },
    [setAnswer],
  );

  const handleToggleMarkForReview = useCallback(
    (checked: boolean) => {
      if (!activeGroup) return;
      setFlaggedForQuestions(activeGroup.questionIds, checked);
    },
    [activeGroup, setFlaggedForQuestions],
  );

  const handleNext = useCallback(
    () => goNextGroup(flatGroups.length - 1),
    [goNextGroup, flatGroups.length],
  );

  const handleJumpToGroup = useCallback(
    (groupIndex: number) => {
      const target = flatGroups[groupIndex];
      if (target) seenPartIds.current.add(target.part.id);
      setIntro(null);
      setTimerStarted(true);
      jumpToGroup(groupIndex);
    },
    [flatGroups, jumpToGroup],
  );

  // ─── Render ───────────────────────────────────────────────────────────────

  // Hiển thị ngay trước khi API trả về — không cần chờ
  if (resumePrompt) {
    return (
      <ResumeSessionPrompt
        answeredCount={Object.keys(session.answers).length}
        remainingSeconds={session.remainingSeconds}
        onResume={handleResume}
        onRestart={handleRestart}
      />
    );
  }

  if (isLoading) return <FullTestSkeleton />;

  if (isError || !data || !currentGroup || !activeGroup) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-100 p-6">
        <Card className="w-full max-w-xl">
          <CardContent className="p-6 text-center text-sm text-muted-foreground">
            Không thể tải dữ liệu bài test hoặc đề chưa có câu hỏi L&R.
          </CardContent>
        </Card>
      </div>
    );
  }

  const isPart1Intro = intro?.type === "part" && intro.part.partNumber === 1;
  const isPart2PlusIntro =
    intro?.type === "part" && intro.part.partNumber !== 1;

  return (
    <div className="select-none">
      {isPart1Intro && (
        <PartIntroCard key={intro!.part.id} onContinue={handleDismissIntro} />
      )}

      {!isPart1Intro && (
        <div className="min-h-screen bg-slate-100">
          <TestHeader
            totalQuestions={totalQuestions}
            initialSeconds={timerInitialSeconds}
            timerStarted={timerStarted}
            sectionLabel={sectionLabel}
            questionRangeLabel={questionRangeLabel}
            answeredCount={answeredCount}
            onTick={tickTimer}
          />

          <main className="mx-auto py-5 px-15">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.05fr_1fr]">
              {isPart2PlusIntro ? (
                <>
                  <LeftPromptCard
                    key={`intro-${intro!.part.id}`}
                    media={[]}
                    partNumber={intro!.part.partNumber}
                    intro={{
                      partNumber: intro!.part.partNumber,
                      audioUrl: intro!.part.instructionAudioUrl,
                      onDismiss: handleDismissIntro,
                    }}
                  />
                  <EmptyRightQuestionCard key={`empty-${intro!.part.id}`} />
                </>
              ) : (
                <>
                  <LeftPromptCard
                    key={`left-${currentGroup.id}`}
                    media={currentGroup.media}
                    partNumber={currentPart?.partNumber}
                    onAudioEnded={canNext ? handleNext : undefined}
                  />
                  <RightQuestionCard
                    key={`right-${currentGroup.id}`}
                    group={currentGroup}
                    startQuestionNumber={activeGroup.startQuestionNumber}
                    selectedByQuestionId={session.answers}
                    onSelect={handleSelect}
                  />
                </>
              )}
            </div>
          </main>

          {currentPart.partNumber > 4 && (
            <TestFooter
              partSections={partSections}
              activeGroupIndex={boundedGroupIndex}
              totalAnswered={answeredCount}
              totalMarked={totalMarked}
              isCurrentMarked={isCurrentMarked}
              onToggleMarkForReview={handleToggleMarkForReview}
              canPrev={canPrev}
              canNext={canNext}
              onPrev={goPrevGroup}
              onNext={handleNext}
              onJumpToGroup={handleJumpToGroup}
              isNavOpen={isNavOpen}
              onToggleNav={handleToggleNav}
            />
          )}
        </div>
      )}
    </div>
  );
}
