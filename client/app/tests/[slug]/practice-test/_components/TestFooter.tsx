"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, TableOfContents } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  NavigatorQuestionPanel,
  type NavigatorPartSection,
} from "./NavigatorQuestion";

interface TestFooterProps {
  partSections: NavigatorPartSection[];
  activeGroupIndex: number;
  totalAnswered: number;
  totalMarked: number;
  isCurrentMarked: boolean;
  onToggleMarkForReview: (checked: boolean) => void;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onJumpToGroup: (groupIndex: number) => void;
  isNavOpen: boolean;
  onToggleNav: () => void;
}

export function TestFooter({
  partSections,
  activeGroupIndex,
  totalAnswered,
  totalMarked,
  isCurrentMarked,
  onToggleMarkForReview,
  canPrev,
  canNext,
  onPrev,
  onNext,
  onJumpToGroup,
  isNavOpen,
  onToggleNav,
}: TestFooterProps) {
  // Close on Escape
  useEffect(() => {
    if (!isNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onToggleNav();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isNavOpen, onToggleNav]);

  return (
    <>
      <NavigatorQuestionPanel
        isOpen={isNavOpen}
        partSections={partSections.filter((p) => p.partNumber > 4)}
        activeGroupIndex={activeGroupIndex}
        totalAnswered={totalAnswered}
        totalMarked={totalMarked}
        onJumpToGroup={onJumpToGroup}
        onClose={onToggleNav}
      />

      <footer className="sticky bottom-0 z-30 border-t-2 bg-slate-100/95 backdrop-blur">
        <div className="flex items-center justify-between">
          {/* Left: mark for review */}
          <div className="flex items-center gap-3 pl-15 text-slate-800">
            <Checkbox
              id="mark-for-review"
              checked={isCurrentMarked}
              onCheckedChange={(checked) =>
                onToggleMarkForReview(checked === true)
              }
              className="border-slate-500"
            />
            <Label htmlFor="mark-for-review" className="cursor-pointer text-sm">
              Mark for review
            </Label>
          </div>

          {/* Right: navigator + prev/next */}
          <div className="flex">
            <button
              type="button"
              onClick={onToggleNav}
              aria-label="Toggle question navigator"
              className={[
                "size-12 cursor-pointer text-white transition-colors",
                isNavOpen ? "bg-primary" : "bg-primary/80 hover:bg-primary",
              ].join(" ")}
            >
              <TableOfContents
                className="size-5 m-auto"
                style={{ transform: "scaleX(-1)" }}
              />
            </button>

            <button
              type="button"
              onClick={onPrev}
              disabled={!canPrev}
              aria-label="Previous group"
              className="size-12 cursor-pointer bg-[#64a933] text-white hover:bg-[#58962d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ChevronLeft className="size-7 m-auto" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={!canNext}
              aria-label="Next group"
              className="size-12 cursor-pointer bg-[#64a933] text-white hover:bg-[#58962d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ChevronRight className="size-7 m-auto" strokeWidth={2} />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
