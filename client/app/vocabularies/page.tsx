"use client";

import { useState, useEffect } from "react";
import { Plus, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useMyVocabularySets,
  usePublicVocabularySets,
  useSavedVocabularySets,
} from "@/app/services/vocabularies";
import { IPaginationQuery } from "@/app/types/pagination";
import Link from "next/link";
import { SetGrid } from "./_components/SetGrid";
import { useDebounce } from "@/hooks/use-debounce";
import { AppPagination } from "@/components/common/Pagination";

function SectionContent({
  useHook,
  query,
  showCreateBtn,
}: {
  useHook: (q: IPaginationQuery) => ReturnType<typeof useMyVocabularySets>;
  query: IPaginationQuery;
  showCreateBtn?: boolean;
}) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [query.search]);

  const { data, isLoading } = useHook({ ...query, page });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        {data && (
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {data.meta.total}
            </span>{" "}
            bộ từ vựng
          </p>
        )}
        {showCreateBtn && (
          <Button size="sm" asChild>
            <Link href="/vocabularies/create">
              <Plus className="mr-1.5 h-4 w-4" />
              Tạo bộ từ mới
            </Link>
          </Button>
        )}
      </div>
      <SetGrid sets={data?.data} isLoading={isLoading} />
      {data && <AppPagination meta={data.meta} onPageChange={setPage} />}
    </div>
  );
}

export default function VocabulariesPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const query: IPaginationQuery = {
    search: debouncedSearch || undefined,
    limit: 20,
  };

  return (
    <main className="container mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bộ từ vựng</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Quản lý và khám phá các bộ từ vựng TOEIC của bạn
          </p>
        </div>
        <Button asChild className="shrink-0">
          <Link href="/vocabularies/create">
            <Plus className="mr-1.5 h-4 w-4" />
            Tạo bộ từ mới
          </Link>
        </Button>
      </div>

      <div className="relative mb-8 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Tìm kiếm bộ từ vựng..."
          className="pl-9 pr-9 h-10 rounded-xl"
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

      <Tabs defaultValue="mine">
        <TabsList className="mb-6 h-10 rounded-xl p-1">
          <TabsTrigger value="mine" className="rounded-lg px-5">
            Của tôi
          </TabsTrigger>
          <TabsTrigger value="public" className="rounded-lg px-5">
            Cộng đồng
          </TabsTrigger>
          <TabsTrigger value="saved" className="rounded-lg px-5">
            Đã lưu
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mine">
          <SectionContent
            useHook={useMyVocabularySets}
            query={query}
            showCreateBtn
          />
        </TabsContent>

        <TabsContent value="public">
          <SectionContent useHook={usePublicVocabularySets} query={query} />
        </TabsContent>

        <TabsContent value="saved">
          <SectionContent useHook={useSavedVocabularySets} query={query} />
        </TabsContent>
      </Tabs>
    </main>
  );
}
