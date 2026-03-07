import { CheckCircle2, XCircle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface Props {
  correct: number;
  total: number;
  onReviewWrong: () => void;
  onBack: () => void;
  hasWrong: boolean;
}

export function ReviewResultScreen({
  correct,
  total,
  onReviewWrong,
  onBack,
  hasWrong,
}: Props) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const wrong = total - correct;

  const emoji =
    pct === 100 ? "🎉" : pct >= 70 ? "👍" : pct >= 40 ? "💪" : "📚";

  return (
    <main className="container mx-auto max-w-md px-4 py-20 flex flex-col items-center gap-6 text-center">
      <p className="text-6xl">{emoji}</p>

      <div>
        <h2 className="text-2xl font-bold">
          {pct === 100 ? "Hoàn hảo!" : "Kết quả ôn tập"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {pct === 100
            ? "Bạn đã trả lời đúng tất cả từ trong phiên này!"
            : "Đây là kết quả lần đầu bạn trả lời mỗi từ."}
        </p>
      </div>

      {/* Score ring */}
      <div className="flex w-full flex-col gap-2 rounded-xl border p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Độ chính xác</span>
          <span className="font-semibold">{pct}%</span>
        </div>
        <Progress value={pct} className="h-2" />

        <div className="mt-2 grid grid-cols-2 divide-x rounded-lg border text-center">
          <div className="py-3">
            <div className="flex items-center justify-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-xl font-bold">{correct}</span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">Đúng ngay</p>
          </div>
          <div className="py-3">
            <div className="flex items-center justify-center gap-1.5 text-destructive">
              <XCircle className="h-4 w-4" />
              <span className="text-xl font-bold">{wrong}</span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">Cần ôn thêm</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Lịch ôn tiếp theo đã được cập nhật tự động theo thuật toán spaced
        repetition.
      </p>

      <div className="flex w-full flex-col gap-2">
        {hasWrong && (
          <Button onClick={onReviewWrong} className="w-full gap-2">
            <RefreshCw className="h-4 w-4" />
            Ôn lại {wrong} từ sai
          </Button>
        )}
        <Button variant="outline" onClick={onBack} className="w-full gap-2">
          <Home className="h-4 w-4" />
          Về trang Học
        </Button>
      </div>
    </main>
  );
}
