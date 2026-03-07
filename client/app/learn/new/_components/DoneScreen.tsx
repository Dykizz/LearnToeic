import { CheckCircle2, PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  mastered: number;
  total: number;
  onBack: () => void;
}

export function DoneScreen({ mastered, total, onBack }: Props) {
  return (
    <main className="container mx-auto max-w-2xl px-4 py-20 flex flex-col items-center gap-6 text-center">
      <PartyPopper className="h-16 w-16 text-yellow-500" />
      <div>
        <h2 className="text-2xl font-bold">Hoàn thành!</h2>
        <p className="text-muted-foreground mt-1">
          Bạn đã học thuộc{" "}
          <span className="font-semibold text-foreground">{mastered}</span> /{" "}
          {total} từ trong phiên này.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-success" />
        <span className="text-sm text-muted-foreground">
          Từ đã được chuyển sang giai đoạn Ôn tập
        </span>
      </div>
      <Button onClick={onBack}>Về trang Học</Button>
    </main>
  );
}
