import Link from "next/link";
import { BookOpen, Globe, Lock, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IVocabularySet } from "@/app/types/vocabularies";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const ACCENTS = [
  "from-blue-500/20 to-blue-500/5 border-blue-500/30",
  "from-violet-500/20 to-violet-500/5 border-violet-500/30",
  "from-emerald-500/20 to-emerald-500/5 border-emerald-500/30",
  "from-orange-500/20 to-orange-500/5 border-orange-500/30",
  "from-rose-500/20 to-rose-500/5 border-rose-500/30",
  "from-cyan-500/20 to-cyan-500/5 border-cyan-500/30",
  "from-amber-500/20 to-amber-500/5 border-amber-500/30",
  "from-pink-500/20 to-pink-500/5 border-pink-500/30",
];

const ICON_BG = [
  "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  "bg-violet-500/15 text-violet-600 dark:text-violet-400",
  "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  "bg-rose-500/15 text-rose-600 dark:text-rose-400",
  "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
  "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  "bg-pink-500/15 text-pink-600 dark:text-pink-400",
];

interface VocabularySetCardProps {
  set: IVocabularySet;
}

export function VocabularySetCard({ set }: VocabularySetCardProps) {
  const idx = set.id % ACCENTS.length;

  return (
    <Link href={`/vocabularies/${set.id}`} className="group block h-full">
      <div
        className={cn(
          "relative flex h-full flex-col rounded-xl border bg-gradient-to-br p-4 transition-all duration-200",
          "hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5",
          ACCENTS[idx],
        )}
      >
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className={cn("rounded-lg p-2", ICON_BG[idx])}>
            <Layers className="h-5 w-5" />
          </div>
          <span className="mt-0.5 text-muted-foreground">
            {set.isPublic ? (
              <Globe className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
          </span>
        </div>

        <div className="flex-1">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-primary">
            {set.name}
          </h3>
          {set.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {set.description}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-medium">
              {set.totalVocabularies} từ
            </span>
          </div>
          <Badge
            variant="secondary"
            className="h-5 px-1.5 text-[10px] uppercase tracking-wide"
          >
            {set.language}
          </Badge>
        </div>
        <p className="mt-1.5 text-right text-[10px] text-muted-foreground/60">
          {formatDate(set.createdAt)}
        </p>
      </div>
    </Link>
  );
}

export function VocabularySetCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-xl border bg-muted/30 p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="h-9 w-9 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-4 animate-pulse rounded bg-muted" />
      </div>
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
      </div>
      <div className="flex justify-between pt-1">
        <div className="h-3 w-16 animate-pulse rounded bg-muted" />
        <div className="h-4 w-10 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
