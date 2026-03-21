"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { IGetVocabularySetsQuery } from "@/types/vocabularies";
import {
  VocabularySetSource,
  VocabularySetVisibility,
} from "@/types/vocabularies";
import type { SortOrder } from "@/types/pagination";
import { useUrlFilters } from "@/hooks/use-url-filters";

export const ALL = "ALL" as const;
type All = typeof ALL;

export type VocabularySourceFilter = VocabularySetSource | All;
export type VocabularyVisibilityFilter = VocabularySetVisibility | All;
export type VocabularySortField = "name" | "createdAt";

function isVocabularySource(v: string | null): v is VocabularySetSource {
  return (
    v !== null &&
    Object.values(VocabularySetSource).includes(v as VocabularySetSource)
  );
}
function isVocabularyVisibility(
  v: string | null,
): v is VocabularySetVisibility {
  return (
    v !== null &&
    Object.values(VocabularySetVisibility).includes(
      v as VocabularySetVisibility,
    )
  );
}
function isVocabularySortField(v: string | null): v is VocabularySortField {
  return v !== null && ["name", "createdAt"].includes(v);
}

export function useVocabularyQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const base = useUrlFilters({ skipUrlSync: true });

  // ── Filter state ──────────────────────────────────────────────────────────
  const [source, setSourceRaw] = useState<VocabularySourceFilter>(() =>
    isVocabularySource(searchParams.get("source"))
      ? (searchParams.get("source") as VocabularySetSource)
      : ALL,
  );
  const [visibility, setVisibilityRaw] = useState<VocabularyVisibilityFilter>(
    () =>
      isVocabularyVisibility(searchParams.get("visibility"))
        ? (searchParams.get("visibility") as VocabularySetVisibility)
        : ALL,
  );

  // ── Sort state ────────────────────────────────────────────────────────────
  const [sortBy, setSortByRaw] = useState<VocabularySortField | undefined>(
    () =>
      isVocabularySortField(searchParams.get("sortBy"))
        ? (searchParams.get("sortBy") as VocabularySortField)
        : undefined,
  );
  const [sortOrder, setSortOrderRaw] = useState<SortOrder | undefined>(() => {
    const o = searchParams.get("sortOrder");
    return o === "asc" || o === "desc" ? o : undefined;
  });

  // ── Setters ───────────────────────────────────────────────────────────────
  const setSource = (v: VocabularySourceFilter) => {
    setSourceRaw(v);
    base.setPage(1);
  };
  const setVisibility = (v: VocabularyVisibilityFilter) => {
    setVisibilityRaw(v);
    base.setPage(1);
  };

  const handleSort = (field: string) => {
    const f = field as VocabularySortField;
    if (sortBy !== f) {
      setSortByRaw(f);
      setSortOrderRaw("asc");
    } else if (sortOrder === "asc") {
      setSortOrderRaw("desc");
    } else {
      setSortByRaw(undefined);
      setSortOrderRaw(undefined);
    }
    base.setPage(1);
  };

  const reset = () => {
    base.reset();
    setSourceRaw(ALL);
    setVisibilityRaw(ALL);
    setSortByRaw(undefined);
    setSortOrderRaw(undefined);
  };

  // ── URL sync ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const params = new URLSearchParams();
    base.applyBaseParams(params);

    if (source !== ALL) params.set("source", source);
    if (visibility !== ALL) params.set("visibility", visibility);
    if (sortBy) params.set("sortBy", sortBy);
    if (sortOrder) params.set("sortOrder", sortOrder);

    const next = params.toString();
    if (next !== searchParams.toString()) {
      router.replace(next ? `${pathname}?${next}` : pathname, {
        scroll: false,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    base.debouncedSearch,
    base.page,
    base.limit,
    source,
    visibility,
    sortBy,
    sortOrder,
    pathname,
  ]);

  const query: IGetVocabularySetsQuery = {
    page: base.page,
    limit: base.limit,
    search: base.debouncedSearch || undefined,
    source: source !== ALL ? source : undefined,
    visibility: visibility !== ALL ? visibility : undefined,
    sortBy,
    sortOrder,
  };

  return {
    filters: {
      search: base.search,
      page: base.page,
      limit: base.limit,
      source,
      visibility,
      sortBy,
      sortOrder,
    },
    setters: {
      setSearch: base.setSearch,
      setPage: base.setPage,
      setLimit: base.setLimit,
      setSource,
      setVisibility,
      handleSort,
    },
    query,
    reset,
  };
}
