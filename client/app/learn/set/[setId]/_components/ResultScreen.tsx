import { useRouter } from "next/navigation";
import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LearnMode } from "./LearnHeader";

interface ResultScreenProps {
  mode: LearnMode;
  correct: number;
  total: number;
  setId: number;
}

export function ResultScreen({
  mode,
  correct,
  total,
  setId,
}: ResultScreenProps) {
  const router = useRouter();
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

  const rating =
    percent >= 90
      ? { label: "Xuất sắc!", color: "text-success" }
      : percent >= 70
        ? { label: "Tốt lắm!", color: "text-warning" }
        : { label: "Cố lên nhé!", color: "text-destructive" };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <Trophy className={cn("h-12 w-12", rating.color)} />
        <h2 className={cn("text-2xl font-bold", rating.color)}>
          {rating.label}
        </h2>
      </div>

      {/* Score card */}
      {mode !== "flashcard" && (
        <Card className="w-full max-w-xs">
          <CardContent className="flex flex-col items-center gap-1 py-6">
            <span className="text-5xl font-bold">{percent}%</span>
            <span className="text-sm text-muted-foreground">
              {correct}/{total} câu đúng
            </span>
          </CardContent>
        </Card>
      )}

      {mode === "flashcard" && (
        <p className="text-muted-foreground text-sm">
          Bạn đã xem qua tất cả {total} từ vựng!
        </p>
      )}

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <Button
          onClick={() => router.push(`/learn?setId=${setId}&mode=${mode}`)}
          variant="default"
          className="w-full"
        >
          Học lại
        </Button>
        <Button
          onClick={() => router.push(`/vocabularies/${setId}`)}
          variant="outline"
          className="w-full"
        >
          Về bộ từ vựng
        </Button>
      </div>
    </div>
  );
}
