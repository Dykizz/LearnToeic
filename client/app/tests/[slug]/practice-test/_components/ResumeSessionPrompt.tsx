import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatTimeToString } from "@/lib/utils";
import { Clock, RotateCcw } from "lucide-react";

interface ResumeSessionPromptProps {
  answeredCount: number;
  remainingSeconds: number;
  onResume: () => void;
  onRestart: () => void;
}

export function ResumeSessionPrompt({
  answeredCount,
  remainingSeconds,
  onResume,
  onRestart,
}: ResumeSessionPromptProps) {
  return (
    <div className="min-h-screen bg-slate-100 grid place-items-center p-6">
      <Card className="w-full max-w-sm">
        <CardContent className="p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-base font-semibold">Tiếp tục bài thi?</h2>
            <p className="text-sm text-muted-foreground">
              Bạn có phiên thi chưa hoàn thành.
            </p>
          </div>

          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{answeredCount} câu đã làm</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTimeToString(remainingSeconds)} còn lại</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button className="flex-1" onClick={onResume}>
              Tiếp tục
            </Button>
            <Button variant="outline" className="flex-1" onClick={onRestart}>
              Làm lại
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
