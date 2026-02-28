"use client";

import { useParams } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useVocabularySetDetail } from "@/app/services/vocabularies";
import { VocabularyCard } from "./_components/VocabularyCard";
import {
  HeaderSkeleton,
  VocabularyCardSkeleton,
} from "./_components/VocabularyCardSkeleton";
import { SetDetailHeader } from "./_components/SetDetailHeader";
import { StudyModes } from "./_components/StudyModes";
import BackButton from "@/components/common/BackButton";

export default function VocabularySetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: set, isLoading, isError } = useVocabularySetDetail(Number(id));

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8 space-y-8">
        <BackButton />

        {isLoading ? (
          <HeaderSkeleton />
        ) : isError || !set ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-20 text-center">
            <p className="text-sm text-muted-foreground">
              Không tìm thấy bộ từ vựng
            </p>
          </div>
        ) : (
          <>
            <SetDetailHeader set={set} />

            <StudyModes setId={set.id} />

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Danh sách từ vựng</h2>
                <span className="text-sm text-muted-foreground">
                  {set.vocabularies.length} từ • Nhấn thẻ để lật
                </span>
              </div>

              {set.vocabularies.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
                  <p className="text-sm text-muted-foreground">
                    Bộ từ chưa có từ nào
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-150 rounded-lg border">
                  <div className="flex flex-col gap-3 p-3">
                    {set.vocabularies.map((vocab, i) => (
                      <VocabularyCard key={vocab.id} vocab={vocab} index={i} />
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>
          </>
        )}

        {isLoading && (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <VocabularyCardSkeleton key={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
