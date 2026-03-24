import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PracticeSession } from "@/types/practice-session";

const SESSION_PREFIX = "practice_session:";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24h
const DEBOUNCE_MS = 500;
const INTERVAL_MS = 15_000; // 15s fallback

// ─── Storage helpers ──────────────────────────────────────────────────────────

export function buildSessionKey(slug: string, parts: number[]) {
  return `${SESSION_PREFIX}${slug}__${[...parts].sort((a, b) => a - b).join(",")}`;
}

export function loadSession(key: string): PracticeSession | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const session: PracticeSession = JSON.parse(raw);
    if (Date.now() - session.savedAt > SESSION_TTL_MS) {
      localStorage.removeItem(key);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function saveSession(key: string, session: PracticeSession) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ ...session, savedAt: Date.now() }),
    );
  } catch {
    // localStorage đầy — bỏ qua, không crash
  }
}

function makeDefaultSession(slug: string, parts: number[]): PracticeSession {
  return {
    slug,
    parts,
    answers: {},
    flagged: [],
    currentGroupIndex: 0,
    remainingSeconds: 0,
    savedAt: Date.now(),
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function usePracticeSession(slug: string, parts: number[]) {
  const key = buildSessionKey(slug, parts);

  // Đọc localStorage một lần duy nhất lúc mount
  const [[initialSession, hasExistingSession]] = useState<
    [PracticeSession, boolean]
  >(() => {
    const loaded = loadSession(key);
    return [loaded ?? makeDefaultSession(slug, parts), Boolean(loaded)];
  });

  const [session, setSession] = useState<PracticeSession>(initialSession);

  // Ref luôn trỏ đến session mới nhất — dùng trong flushSave / interval
  const sessionRef = useRef<PracticeSession>(session);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedAt = useRef<number>(0);

  // ── Ghi xuống localStorage ────────────────────────────────────────────────
  const flushSave = useCallback(() => {
    saveSession(key, sessionRef.current);
    lastSavedAt.current = Date.now();
  }, [key]);

  // ── Debounce: gọi sau mỗi thao tác của user ──────────────────────────────
  const scheduleSave = useCallback(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(flushSave, DEBOUNCE_MS);
    lastSavedAt.current = Date.now();
  }, [flushSave]);

  // ── Interval fallback: save nếu 15s không có thao tác ────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      if (Date.now() - lastSavedAt.current >= INTERVAL_MS) flushSave();
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [flushSave]);

  // ── Flush khi unmount (rời trang giữa chừng) ─────────────────────────────
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      flushSave();
    };
  }, [flushSave]);

  // ─── Navigation ──────────────────────────────────────────────────────────

  const jumpToGroup = useCallback(
    (index: number) => {
      setSession((prev) => ({
        ...prev,
        currentGroupIndex: Math.max(0, index),
      }));
      scheduleSave();
    },
    [scheduleSave],
  );

  const goPrevGroup = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      currentGroupIndex: Math.max(0, prev.currentGroupIndex - 1),
    }));
    scheduleSave();
  }, [scheduleSave]);

  const goNextGroup = useCallback(
    (maxIndex: number) => {
      setSession((prev) => ({
        ...prev,
        currentGroupIndex: Math.min(
          prev.currentGroupIndex + 1,
          Math.max(0, maxIndex),
        ),
      }));
      scheduleSave();
    },
    [scheduleSave],
  );

  // ─── Answers ─────────────────────────────────────────────────────────────

  const setAnswer = useCallback(
    (questionId: number, selected: "A" | "B" | "C" | "D") => {
      setSession((prev) => ({
        ...prev,
        answers: { ...prev.answers, [questionId]: selected },
      }));
      scheduleSave();
    },
    [scheduleSave],
  );

  // ─── Flagged ─────────────────────────────────────────────────────────────

  const setFlaggedForQuestions = useCallback(
    (questionIds: number[], checked: boolean) => {
      setSession((prev) => {
        const set = new Set(prev.flagged);
        questionIds.forEach((id) => (checked ? set.add(id) : set.delete(id)));
        return { ...prev, flagged: Array.from(set) };
      });
      scheduleSave();
    },
    [scheduleSave],
  );

  // Derived: Record<questionId, boolean> — dùng trực tiếp cho UI / navigator
  const markedByQuestionId = useMemo(
    () =>
      Object.fromEntries(session.flagged.map((id) => [id, true])) as Record<
        number,
        boolean
      >,
    [session.flagged],
  );

  // ─── Timer ───────────────────────────────────────────────────────────────

  /**
   * Chỉ update state — KHÔNG scheduleSave.
   * Timer tick mỗi giây, interval 15s lo việc persist.
   */
  const tickTimer = useCallback((remainingSeconds: number) => {
    setSession((prev) => ({ ...prev, remainingSeconds }));
  }, []);

  // ─── Clear ───────────────────────────────────────────────────────────────

  /** Xóa localStorage + reset in-memory về default (khi "Làm lại") */
  const clearSession = useCallback(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    localStorage.removeItem(key);
    setSession(makeDefaultSession(slug, parts));
  }, [key, slug, parts]);

  return {
    session,
    hasExistingSession,
    // Navigation — thay thế hoàn toàn Zustand
    currentGroupIndex: session.currentGroupIndex,
    jumpToGroup,
    goPrevGroup,
    goNextGroup,
    // Answers & flags
    markedByQuestionId,
    setAnswer,
    setFlaggedForQuestions,
    // Timer
    tickTimer,
    // Lifecycle
    clearSession,
  };
}
