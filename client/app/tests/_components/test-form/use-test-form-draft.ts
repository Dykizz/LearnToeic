"use client";

import { useEffect, useRef } from "react";
import type { UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import type { CreateTestFormValues } from "@/schemas/test";
import { useTestFormStore } from "@/stores/test-form-store";
import { useTestFormDraftStore } from "@/stores/test-form-draft-store";

const SAVE_DELAY_MS = 600;

function isValidDraftShape(value: unknown): value is CreateTestFormValues {
  if (!value || typeof value !== "object") {
    return false;
  }

  const draft = value as Partial<CreateTestFormValues>;

  return (
    typeof draft.title === "string" &&
    typeof draft.source === "string" &&
    typeof draft.slug === "string" &&
    typeof draft.type === "string" &&
    typeof draft.skill === "string" &&
    typeof draft.description === "string" &&
    typeof draft.isPublished === "boolean" &&
    Array.isArray(draft.parts)
  );
}

export function useTestFormDraft(methods: UseFormReturn<CreateTestFormValues>) {
  const draft = useTestFormDraftStore((state) => state.draft);
  const hasHydrated = useTestFormDraftStore((state) => state.hasHydrated);
  const setDraft = useTestFormDraftStore((state) => state.setDraft);
  const clearDraft = useTestFormDraftStore((state) => state.clearDraft);
  const resetUi = useTestFormStore((state) => state.resetUi);
  const hasRestoredDraftRef = useRef(false);
  const saveTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!hasHydrated || hasRestoredDraftRef.current) {
      return;
    }

    hasRestoredDraftRef.current = true;

    if (!draft) {
      return;
    }

    if (!isValidDraftShape(draft)) {
      clearDraft();
      return;
    }

    methods.reset(draft);
    resetUi();
    toast.success("Đã khôi phục bản nháp cục bộ");
  }, [clearDraft, draft, hasHydrated, methods, resetUi]);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    const subscription = methods.watch((values, info) => {
      if (!info.name) {
        return;
      }

      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = window.setTimeout(() => {
        setDraft(values as CreateTestFormValues);
      }, SAVE_DELAY_MS);
    });

    return () => {
      subscription.unsubscribe();

      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [hasHydrated, methods, setDraft]);

  return {
    clearDraft,
    hasDraft: !!draft,
  };
}
