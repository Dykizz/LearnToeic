import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
interface FullScreenLoaderProps {
  message?: string;
  className?: string;
  spinnerClassName?: string;
}

export function FullScreenLoader({
  message = "Đang xử lý, vui lòng đợi...",
  className,
  spinnerClassName,
}: FullScreenLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-6 text-center",
        className,
      )}
    >
      <Loader2
        className={cn("h-9 w-9 animate-spin text-primary", spinnerClassName)}
      />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
