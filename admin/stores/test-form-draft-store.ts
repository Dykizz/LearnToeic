import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CreateTestFormValues } from "@/schemas/test";

interface TestFormDraftState {
  draft: CreateTestFormValues | null;
  hasHydrated: boolean;
  setDraft: (draft: CreateTestFormValues) => void;
  clearDraft: () => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export const useTestFormDraftStore = create<TestFormDraftState>()(
  persist(
    (set) => ({
      draft: null,
      hasHydrated: false,
      setDraft: (draft) => set({ draft }),
      clearDraft: () => set({ draft: null }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: "test-form-draft-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ draft: state.draft }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
