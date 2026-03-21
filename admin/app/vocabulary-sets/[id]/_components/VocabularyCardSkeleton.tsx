import { Skeleton } from "@/components/ui/skeleton";

export function VocabularyCardSkeleton() {
  return (
    <div className="h-28 rounded-lg border bg-card px-4 flex items-center gap-4">
      <Skeleton className="h-4 w-6 shrink-0" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="h-5 w-10 rounded-full shrink-0" />
    </div>
  );
}

export function HeaderSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex gap-2 pt-1">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-12 rounded-full" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
    </div>
  );
}
