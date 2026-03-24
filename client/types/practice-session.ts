export interface PracticeSession {
  slug: string;
  parts: number[];
  answers: Record<number, "A" | "B" | "C" | "D">;
  flagged: number[];
  currentGroupIndex: number;
  remainingSeconds: number;
  savedAt: number;
}
