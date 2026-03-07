import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onBack: () => void;
}

export function EmptyScreen({ onBack }: Props) {
  return (
    <main className="container mx-auto max-w-2xl px-4 py-20 flex flex-col items-center gap-6 text-center">
      <BookOpen className="h-16 w-16 text-muted-foreground" />
      <div>
        <h2 className="text-xl font-semibold">Không có từ nào cần học</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Thêm từ vào lịch học từ trang Bộ từ vựng.
        </p>
      </div>
      <Button onClick={onBack}>Quay lại</Button>
    </main>
  );
}
