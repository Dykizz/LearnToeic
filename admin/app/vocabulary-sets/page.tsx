"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, RefreshCcw, Search } from "lucide-react";
import Link from "next/link";
import { VocabularySetTable } from "./_components/VocabularySetTable";
import { ALL, useVocabularyQuery } from "./use-vocabulary-set-query";
import {
  useDeleteVocabularySet,
  useVocabularySets,
} from "@/services/vocabularies";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  VocabularySetSource,
  VocabularySetVisibility,
} from "@/types/vocabularies";

export default function VocabularySetsManagementPage() {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const { filters, setters, query, reset } = useVocabularyQuery();
  const { data, isLoading, isError, error, refetch } = useVocabularySets(query);
  const { mutate: deleteVocabularySet, isPending: isDeleting } =
    useDeleteVocabularySet();

  const vocabularySets = data?.data ?? [];
  const meta = data?.meta;

  function handleDeleteVocabularySet(id: number) {
    setDeletingId(id);
    deleteVocabularySet(id, {
      onSettled: () => setDeletingId(null),
    });
  }

  return (
    <section className="space-y-6">
      <h1 className="text-md font-semibold md:text-2xl">Quản lý bộ từ vựng</h1>

      <Card>
        <CardHeader className="flex justify-between items-center">
          <CardTitle>Danh sách bộ từ vựng</CardTitle>

          <Link className="mr-2" href="/vocabulary-sets/create">
            <Button>
              <Plus className="size-4" />
              Thêm bộ từ vựng mới
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <div className="flex-1 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={filters.search}
                  onChange={(e) => setters.setSearch(e.target.value)}
                  placeholder="Tìm theo tiêu đề "
                  className="pl-9"
                />
              </div>

              <Select value={filters.source} onValueChange={setters.setSource}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Nguồn" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Tất cả nguồn</SelectItem>
                  <SelectItem value={VocabularySetSource.SYSTEM}>
                    Hệ thống
                  </SelectItem>
                  <SelectItem value={VocabularySetSource.USER}>
                    Người dùng
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.visibility}
                onValueChange={setters.setVisibility}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Tính công khai" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Tất cả tính công khai</SelectItem>
                  <SelectItem value={VocabularySetVisibility.PUBLIC}>
                    Công khai
                  </SelectItem>
                  <SelectItem value={VocabularySetVisibility.PRIVATE}>
                    Riêng tư
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Button variant="outline" size="sm" onClick={reset}>
                <RefreshCcw className="size-4" />
              </Button>
            </div>
          </div>

          <VocabularySetTable
            vocabularySets={vocabularySets}
            meta={meta}
            isLoading={isLoading}
            isError={isError}
            error={error}
            sort={{ sortBy: filters.sortBy, sortOrder: filters.sortOrder }}
            onSort={setters.handleSort}
            onPageChange={setters.setPage}
            onLimitChange={setters.setLimit}
            onRetry={refetch}
            onReset={reset}
            isDeleting={isDeleting}
            deletingId={deletingId}
            onDelete={handleDeleteVocabularySet}
          />
        </CardContent>
      </Card>
    </section>
  );
}
