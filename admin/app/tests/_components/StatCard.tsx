import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type Variant = "primary" | "success" | "warning" | "destructive" | "default";

interface StatCardProps {
  label: string;
  value: number;
  icon?: LucideIcon;
  variant?: Variant;
}

const variantStyles: Record<
  Variant,
  {
    card: string;
    icon: string;
    value: string;
    dot: string;
  }
> = {
  default: {
    card: "border-border bg-background",
    icon: "bg-muted text-muted-foreground",
    value: "text-foreground",
    dot: "bg-muted-foreground",
  },
  primary: {
    card: "border-primary/20 bg-primary/5",
    icon: "bg-primary/10 text-primary",
    value: "text-primary",
    dot: "bg-primary",
  },
  success: {
    card: "border-success/20 bg-success/5",
    icon: "bg-success/10 text-success",
    value: "text-success",
    dot: "bg-success",
  },
  warning: {
    card: "border-warning/20 bg-warning/5",
    icon: "bg-warning/10 text-warning",
    value: "text-warning",
    dot: "bg-warning",
  },
  destructive: {
    card: "border-destructive/20 bg-destructive/5",
    icon: "bg-destructive/10 text-destructive",
    value: "text-destructive",
    dot: "bg-destructive",
  },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  variant = "default" as Variant,
}: StatCardProps) {
  const s = variantStyles[variant];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border px-4 py-3 transition-shadow hover:shadow-sm",
        s.card,
      )}
    >
      {/* Decorative dot */}
      <span
        className={cn(
          "absolute right-3 top-3 size-1.5 rounded-full opacity-60",
          s.dot,
        )}
      />

      <div className="flex items-start gap-3">
        {Icon && (
          <span className={cn("rounded-lg p-1.5", s.icon)}>
            <Icon className="size-3.5" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted-foreground">{label}</p>
          <p
            className={cn(
              "mt-0.5 text-2xl font-semibold tabular-nums",
              s.value,
            )}
          >
            {value.toLocaleString("vi-VN")}
          </p>
        </div>
      </div>
    </div>
  );
}
