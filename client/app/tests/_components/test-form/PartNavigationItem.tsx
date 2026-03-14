"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { CreateTestFormValues } from "@/schemas/test";
import { useTestFormStore } from "@/stores/test-form-store";
import { getPartRequired, SKILL_SHORT } from "./constants";
import { countPartQuestions } from "./selectors";
import { Button } from "@/components/ui/button";
import { PartSkill } from "@/types/test";

interface PartNavigationItemProps {
  index: number;
  mode: "sidebar" | "mobile";
}

export function PartNavigationItem({ index, mode }: PartNavigationItemProps) {
  const { control } = useFormContext<CreateTestFormValues>();
  const activeSection = useTestFormStore((state) => state.activeSection);
  const setActiveSection = useTestFormStore((state) => state.setActiveSection);
  const part = useWatch({
    control,
    name: `parts.${index}` as const,
  });

  const groupCount = part?.groups?.length ?? 0;
  const questionCount = countPartQuestions(part);
  const required = getPartRequired(part?.skill ?? "", part?.partNumber ?? 0);
  const isComplete = !required || questionCount === required.count;

  if (mode === "mobile") {
    return (
      <Button
        onClick={() => setActiveSection(index)}
        className={cn(
          "shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border",
          activeSection === index
            ? "bg-primary/10 text-primary border-primary/30"
            : "border-border hover:bg-muted",
        )}
      >
        {index + 1}. {SKILL_SHORT[part?.skill ?? "LISTENING"]}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActiveSection(index)}
      className={cn(
        "w-full text-left rounded-lg px-3 py-2 text-sm transition-colors",
        activeSection === index
          ? "bg-primary/10 text-primary border border-primary/20 font-medium"
          : "hover:bg-muted text-foreground",
      )}
    >
      <div className="flex items-center gap-2">
        <Badge
          variant={activeSection === index ? "default" : "secondary"}
          className="text-xs w-6 h-5 justify-center p-0 shrink-0"
        >
          {index + 1}
        </Badge>
        <span className="truncate flex-1 text-xs">
          {part?.title ?? `Part ${index + 1}`}
        </span>
      </div>
      <div className="flex gap-1 mt-0.5 ml-8 text-[10px] text-muted-foreground items-center">
        <span>{SKILL_SHORT[part?.skill ?? PartSkill.LISTENING]}</span>
        <span>·</span>
        <span>{groupCount} nhóm</span>
        <span>·</span>
        <span
          className={isComplete ? "text-success" : "text-warning font-semibold"}
        >
          {questionCount}
          {required ? `/${required.count}` : ""} câu{!isComplete && " ⚠"}
        </span>
      </div>
    </button>
  );
}
