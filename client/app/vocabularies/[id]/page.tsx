"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useVocabularySetDetail } from "@/services/vocabularies";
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
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!set) return [];
    const q = search.trim().toLowerCase();
    if (!q) return set.vocabularies;
    return set.vocabularies.filter(
      (v) =>
        v.word.toLowerCase().includes(q) ||
        v.meaning.toLowerCase().includes(q) ||
        v.pronunciation?.toLowerCase().includes(q),
    );
  }, [set, search]);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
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
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Danh sách từ vựng</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {filtered.length !== set.vocabularies.length
                      ? `${filtered.length} / ${set.vocabularies.length} từ`
                      : `${set.vocabularies.length} từ • Nhấn thẻ để lật`}
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Tìm từ, nghĩa..."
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
              </div>

              {set.vocabularies.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
                  <p className="text-sm text-muted-foreground">
                    Bộ từ chưa có từ nào
                  </p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
                  <p className="text-sm text-muted-foreground">
                    Không tìm thấy từ nào khớp với &ldquo;{search}&rdquo;
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {filtered.map((vocab, i) => (
                    <VocabularyCard
                      key={vocab.id}
                      vocab={vocab}
                      index={set.vocabularies.indexOf(vocab)}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {isLoading && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <VocabularyCardSkeleton key={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
