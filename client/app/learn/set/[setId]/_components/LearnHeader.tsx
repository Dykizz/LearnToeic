import { ArrowLeft, BookOpen, HelpCircle, PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type LearnMode = "flashcard" | "quiz" | "type";

const MODE_META: Record<
  LearnMode,
  { label: string; icon: React.ElementType; className: string }
> = {
  flashcard: {
    label: "Flashcard",
    icon: BookOpen,
    className: "text-primary bg-primary/10",
  },
  quiz: {
    label: "Trắc nghiệm",
    icon: HelpCircle,
    className: "text-warning bg-warning/10",
  },
  type: {
    label: "Nhập từ",
    icon: PencilLine,
    className: "text-success bg-success/10",
  },
};

interface LearnHeaderProps {
  mode: LearnMode;
  setName: string;
  current: number;
  total: number;
  onBack: () => void;
}

export function LearnHeader({
  mode,
  setName,
  current,
  total,
  onBack,
}: LearnHeaderProps) {
  const meta = MODE_META[mode];
  const Icon = meta.icon;
  const progress = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="border-b bg-background px-4 py-3 space-y-3">
      <div className="mx-auto max-w-3xl flex items-center justify-between gap-4">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground hover:text-foreground shrink-0"
          onClick={onBack}
        >
          <ArrowLeft className="h-4 w-4" />
          Thoát
        </Button>

        <div className="flex min-w-0 flex-col items-center gap-0.5">
          <p className="truncate text-sm font-semibold">{setName}</p>
          <p className="text-xs text-muted-foreground">
            {current}/{total} từ
          </p>
        </div>

        <Badge
          variant="outline"
          className={cn("shrink-0 gap-1 text-xs font-medium", meta.className)}
        >
          <Icon className="h-3 w-3" />
          {meta.label}
        </Badge>
      </div>

      <div className="mx-auto max-w-3xl">
        <Progress value={progress} className="h-1.5" />
      </div>
    </div>
  );
}
