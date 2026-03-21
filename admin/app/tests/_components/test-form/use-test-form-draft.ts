"use client";

import { useEffect, useRef } from "react";
import type { UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import type { CreateTestFormValues } from "@/schemas/test";
import { useTestFormStore } from "@/stores/test-form-store";
import { useTestFormDraftStore } from "@/stores/test-form-draft-store";

const SAVE_DELAY_MS = 600;

function isValidDraftShape(value: unknown): value is CreateTestFormValues {
  if (!value || typeof value !== "object") return false;
  const d = value as Partial<CreateTestFormValues>;
  return (
    typeof d.title === "string" &&
    typeof d.source === "string" &&
    typeof d.slug === "string" &&
    typeof d.skill === "string" &&
    typeof d.description === "string" &&
    typeof d.isPublished === "boolean" &&
    Array.isArray(d.parts)
  );
}

export function useTestFormDraft(
  methods: UseFormReturn<CreateTestFormValues> | null,
) {
  const draft = useTestFormDraftStore((s) => s.draft);
  const hasHydrated = useTestFormDraftStore((s) => s.hasHydrated);
  const setDraft = useTestFormDraftStore((s) => s.setDraft);
  const clearDraft = useTestFormDraftStore((s) => s.clearDraft);
  const resetUi = useTestFormStore((s) => s.resetUi);

  const hasRestoredRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    // Disabled (edit mode) hoặc chưa hydrate hoặc đã restore rồi
    if (!methods || !hasHydrated || hasRestoredRef.current) return;

    hasRestoredRef.current = true;

    if (!draft) return;

    if (!isValidDraftShape(draft)) {
      clearDraft();
      return;
    }

    methods.reset(draft);
    resetUi();
    toast.success("Đã khôi phục bản nháp cục bộ");
  }, [methods, hasHydrated, draft, clearDraft, resetUi]);

  // ── Auto-save on change ──────────────────────────────────────────────────────
  useEffect(() => {
    // Disabled (edit mode) hoặc chưa hydrate
    if (!methods || !hasHydrated) return;

    const sub = methods.watch((values, { name }) => {
      if (!name) return; // bỏ qua lần emit đầu tiên khi subscribe

      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        setDraft(values as CreateTestFormValues);
      }, SAVE_DELAY_MS);
    });

    return () => {
      sub.unsubscribe();
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [methods, hasHydrated, setDraft]);

  return {
    clearDraft,
    hasDraft: !!draft,
  };
}
