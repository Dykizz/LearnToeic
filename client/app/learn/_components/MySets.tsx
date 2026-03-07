"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Eye,
  Layers,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AppPagination } from "@/components/common/Pagination";
import { useMySets, useTodayOverview } from "@/services/learn-vocabularies";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";

function SetCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-xl border bg-muted/30 p-4 space-y-3">
      <div className="flex items-start justify-between">
        <Skeleton className="h-9 w-9 rounded-lg" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <Skeleton className="h-1.5 w-full rounded-full" />
      <Skeleton className="h-8 w-full rounded-md" />
    </div>
  );
}

export function MySets({ showCreateBtn }: { showCreateBtn?: boolean }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data, isLoading } = useMySets({
    page,
    limit: 8,
    search: debouncedSearch || undefined,
  });
  const { data: overview } = useTodayOverview();

  const learnedTodayCount = overview?.learnedTodayCount ?? 0;
  const dailyGoal = overview?.dailyGoal ?? 20;
  const remaining = Math.max(0, dailyGoal - learnedTodayCount);

  const handleLearnClick = (setId: number) => {
    if (remaining <= 0) {
      toast.info(
        "Bạn đã đạt mục tiêu hôm nay! Hãy tăng mục tiêu để tiếp tục học nhé.",
      );
    } else {
      router.push(`/learn/new?setId=${setId}`);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header: count + search + create */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground shrink-0">
          {data ? (
            <>
              <span className="font-semibold text-foreground">
                {data.meta.total}
              </span>{" "}
              bộ từ vựng
            </>
          ) : (
            " "
          )}
        </p>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Tìm kiếm bộ từ..."
              className="pl-9 pr-9 h-9 rounded-xl"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {showCreateBtn && (
            <Button size="sm" asChild className="shrink-0">
              <Link href="/vocabularies/create">
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Tạo bộ từ
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Reached daily goal banner */}
      {!isLoading && remaining <= 0 && data && data.data.length > 0 && (
        <div className="flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm bg-success/80 text-success-foreground">
          <span>
            Bạn đã đạt mục tiêu{" "}
            <strong>
              {learnedTodayCount}/{dailyGoal} từ
            </strong>{" "}
            hôm nay.
          </span>
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SetCardSkeleton key={i} />
          ))}
        </div>
      ) : !data || data.data.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center gap-3">
          <div className="rounded-full bg-muted p-4">
            <BookOpen className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">Chưa có bộ từ nào</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Tạo bộ từ đầu tiên để bắt đầu học!
            </p>
          </div>
          {showCreateBtn && (
            <Button size="sm" asChild>
              <Link href="/vocabularies/create">
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Tạo bộ từ mới
              </Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.data.map((set) => {
              const isDone = set.progressPercent === 100;

              return (
                <div
                  key={set.setId}
                  className={cn(
                    "relative flex h-full flex-col rounded-xl border bg-linear-to-br p-4 transition-all duration-200",
                    "hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5",
                  )}
                >
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="rounded-lg p-2 bg-muted">
                      <Layers className="h-5 w-5" />
                    </div>
                    {isDone ? (
                      <Badge className="shrink-0 gap-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 text-[10px] h-5 px-1.5">
                        <CheckCircle2 className="h-3 w-3" />
                        Hoàn thành
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {set.progressPercent}%
                      </span>
                    )}
                  </div>

                  <div className="flex-1">
                    <Link href={`/vocabularies/${set.setId}`}>
                      <h3 className="line-clamp-2 text-sm font-semibold leading-snug hover:text-primary">
                        {set.set.name}
                      </h3>
                    </Link>
                    {set.set.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {set.set.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 space-y-1.5">
                    <Progress value={set.progressPercent} className="h-1.5" />

                    <span className="text-xs text-muted-foreground">
                      {set.learnedWords}/{set.totalWords} từ
                    </span>
                  </div>

                  <div className="mt-3 flex gap-1.5">
                    {isDone ? (
                      <Link
                        href={`/vocabularies/${set.setId}`}
                        className="flex-1"
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full cursor-pointer"
                        >
                          Xem lại
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        size="sm"
                        className="flex-1 cursor-pointer"
                        variant={remaining <= 0 ? "outline" : "default"}
                        onClick={() => handleLearnClick(set.setId)}
                      >
                        Học từ mới
                      </Button>
                    )}
                    <Link href={`/vocabularies/${set.setId}`} title="Flashcard">
                      <Button
                        size="sm"
                        variant="outline"
                        className="px-2 cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          <AppPagination meta={data.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
