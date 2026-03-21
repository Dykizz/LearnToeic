import { create } from "zustand";

export type TestFormSection = "info" | number;

interface TestFormUiState {
  activeSection: TestFormSection;
  openGroups: Record<string, boolean>;
  openQuestions: Record<string, boolean>;
  openSwQuestions: Record<string, boolean>;
  setActiveSection: (section: TestFormSection) => void;
  toggleGroup: (groupId: string) => void;
  toggleQuestion: (questionId: string) => void;
  toggleSwQuestion: (questionId: string) => void;
  resetUi: () => void;
}

function toggleRecordEntry(
  source: Record<string, boolean>,
  key: string,
): Record<string, boolean> {
  return {
    ...source,
    [key]: !(source[key] ?? true),
  };
}

export const useTestFormStore = create<TestFormUiState>((set) => ({
  activeSection: "info",
  openGroups: {},
  openQuestions: {},
  openSwQuestions: {},
  setActiveSection: (section) => set({ activeSection: section }),
  toggleGroup: (groupId) =>
    set((state) => ({
      openGroups: toggleRecordEntry(state.openGroups, groupId),
    })),
  toggleQuestion: (questionId) =>
    set((state) => ({
      openQuestions: toggleRecordEntry(state.openQuestions, questionId),
    })),
  toggleSwQuestion: (questionId) =>
    set((state) => ({
      openSwQuestions: toggleRecordEntry(state.openSwQuestions, questionId),
    })),
  resetUi: () =>
    set({
      activeSection: "info",
      openGroups: {},
      openQuestions: {},
      openSwQuestions: {},
    }),
}));
