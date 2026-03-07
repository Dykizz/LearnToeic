import { BookOpen } from "lucide-react";
import { IVocabularySet } from "@/types/vocabularies";
import {
  VocabularySetCard,
  VocabularySetCardSkeleton,
} from "./VocabularySetCard";

export function SetGrid({
  sets,
  isLoading,
}: {
  sets: IVocabularySet[] | undefined;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <VocabularySetCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!sets?.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center gap-3">
        <div className="rounded-full bg-muted p-4">
          <BookOpen className="h-8 w-8 text-muted-foreground" />
        </div>
        <div>
          <p className="text-sm font-medium">Chưa có bộ từ vựng nào</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Tạo bộ từ đầu tiên để bắt đầu học!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {sets.map((set) => (
        <VocabularySetCard
          key={set.id}
          set={set}
        />
      ))}
    </div>
  );
}
