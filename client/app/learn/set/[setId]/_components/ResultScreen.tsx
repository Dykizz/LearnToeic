import { useRouter } from "next/navigation";
import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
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

      {mode === "type" && (
        <p className="text-muted-foreground text-sm">
          Bạn đã hoàn thành đúng {total} từ vựng
        </p>
      )}

      {mode == "quiz" && (
        <p className="text-muted-foreground text-sm">
          Bạn đã hoàn thành đúng {correct}/{total} câu
        </p>
      )}

      {mode === "flashcard" && (
        <p className="text-muted-foreground text-sm">
          Bạn đã xem qua tất cả {total} từ vựng!
        </p>
      )}

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <Button asChild variant="default" className="w-full">
          <a href={`/learn/set/${setId}?mode=${mode}`} className="w-full">
            Học lại
          </a>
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
