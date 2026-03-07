import { Rating } from "./_components/LearningFlashcard";

// ─── Ngưỡng chuyển phase ────────────────────────────────────────────────
const QUIZ_THRESHOLD = 40; // score >= 40 → chuyển sang quiz
const MASTERED_THRESHOLD = 120; // score >= 120 → học thuộc

// ─── Flashcard rating ────────────────────────────────────────────────────
const RATING_CONFIG: Record<Rating, { gain: number; priority: number }> = {
  forget: { gain: 0, priority: 1 },
  hard: { gain: 5, priority: 3 },
  normal: { gain: 10, priority: 5 },
  easy: { gain: 15, priority: 6 },
};

// ─── Quiz ────────────────────────────────────────────────────────────────
const QUIZ_CORRECT_GAIN = 20;
const QUIZ_WRONG_GAIN = -10;
const SCORE_MIN = 0;
const QUIZ_CORRECT_PRIORITY = 4;
const QUIZ_WRONG_PRIORITY = 3;

// ─── Momentum (streak bonus) ─────────────────────────────────────────────
// streak 0→1× | 1→1.25× | 2→1.5× | 3→1.75× | 4+→2.0× (cap hạ xuống để tránh vọt điểm)
const MOMENTUM_MAX = 2.0;
function calcMomentum(streak: number) {
  return Math.min(1 + streak * 0.25, MOMENTUM_MAX);
}

// ─── Block (nhóm từ) ───────────────────────────────────────────────────
// Mỗi lần thấy đủ BLOCKS từ mới trong block hiện tại → unlock block tiếp
const BLOCKS = 5;
// Khoảng cách priority giữa các block – đủ lớn để từ block cũ không vượt lên trước block mới
const BLOCK_GAP = 50;

export {
  QUIZ_THRESHOLD,
  MASTERED_THRESHOLD,
  RATING_CONFIG,
  QUIZ_CORRECT_GAIN,
  QUIZ_WRONG_GAIN,
  SCORE_MIN,
  QUIZ_CORRECT_PRIORITY,
  QUIZ_WRONG_PRIORITY,
  BLOCKS,
  BLOCK_GAP,
  calcMomentum,
};
