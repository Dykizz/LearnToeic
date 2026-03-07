import { Skeleton } from "@/components/ui/skeleton";

export function PageSkeleton() {
  return (
    <main className="container mx-auto max-w-2xl px-4 py-8 space-y-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-72 w-full rounded-2xl" />
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    </main>
  );
}
