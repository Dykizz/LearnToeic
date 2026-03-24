import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function FullTestSkeleton() {
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="h-17 bg-slate-900" />
      <div className="mx-auto max-w-350 p-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.05fr_1fr]">
          <Card>
            <CardContent className="p-4 space-y-4">
              <Skeleton className="h-7 w-2/3" />
              <Skeleton className="h-115 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-6 w-56" />
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12 w-full" />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
