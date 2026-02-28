"use client";

import { useRouter } from "next/navigation";
import { BookOpen, HelpCircle, PencilLine } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const MODES = [
  {
    mode: "flashcard",
    icon: BookOpen,
    label: "Flashcard",
    description: "Lật thẻ để ghi nhớ từ vựng",
    className:
      "hover:border-primary/50 hover:bg-primary/5 group-hover:text-primary",
    iconClass: "text-primary",
  },
  {
    mode: "quiz",
    icon: HelpCircle,
    label: "Trắc nghiệm",
    description: "Chọn đáp án đúng từ 4 gợi ý",
    className:
      "hover:border-warning/50 hover:bg-warning/5 group-hover:text-warning",
    iconClass: "text-warning",
  },
  {
    mode: "type",
    icon: PencilLine,
    label: "Nhập từ",
    description: "Gõ chính xác từ vựng theo nghĩa",
    className:
      "hover:border-success/50 hover:bg-success/5 group-hover:text-success",
    iconClass: "text-success",
  },
] as const;

interface StudyModesProps {
  setId: number;
}

export function StudyModes({ setId }: StudyModesProps) {
  const router = useRouter();

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold">Học tập</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {MODES.map(
          ({ mode, icon: Icon, label, description, className, iconClass }) => (
            <button
              key={mode}
              onClick={() => router.push(`/learn?setId=${setId}&mode=${mode}`)}
              className="group text-left"
            >
              <Card
                className={cn(
                  "cursor-pointer transition-all duration-200",
                  className,
                )}
              >
                <CardContent className="flex items-center gap-3 p-4">
                  <span
                    className={cn(
                      "shrink-0 rounded-md p-2 bg-muted",
                      iconClass,
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-none mb-1">
                      {label}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </button>
          ),
        )}
      </div>
    </div>
  );
}
