"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebounce } from "@/hooks/use-debounce";

export const DEFAULT_LIMIT = 10;

function parsePositiveInt(value: string | null, fallback: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

interface UseUrlFiltersOptions {
  /**
   * Truyền `true` khi hook con tự quản lý URL sync.
   * Tránh 2 effect cùng ghi URL gây conflict.
   */
  skipUrlSync?: boolean;
}

/**
 * useUrlFilters — quản lý filter state (page/limit/search) + sync URL.
 *
 * Dùng thẳng cho trang đơn giản, hoặc làm base cho hook mở rộng:
 *
 * @example — hook con tự sync URL:
 *   const base = useUrlFilters({ skipUrlSync: true });
 *   // gộp base.applyBaseParams() vào URL effect của hook con
 */
export function useUrlFilters(options: UseUrlFiltersOptions = {}) {
  const { skipUrlSync = false } = options;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [page, setPageRaw] = useState(() =>
    parsePositiveInt(searchParams.get("page"), 1),
  );
  const [limit, setLimitRaw] = useState(() =>
    parsePositiveInt(searchParams.get("limit"), DEFAULT_LIMIT),
  );
  const [search, setSearchRaw] = useState(
    () => searchParams.get("search") ?? "",
  );

  const debouncedSearch = useDebounce(search.trim(), 400);

  // Setters — reset page về 1 khi filter thay đổi
  const setSearch = (v: string) => {
    setSearchRaw(v);
    setPageRaw(1);
  };
  const setLimit = (v: number) => {
    setLimitRaw(v);
    setPageRaw(1);
  };
  const setPage = (v: number) => setPageRaw(v);

  const reset = () => {
    setSearchRaw("");
    setPageRaw(1);
    setLimitRaw(DEFAULT_LIMIT);
  };

  /** Ghi base params vào URLSearchParams — dùng trong URL effect của hook con */
  const applyBaseParams = (params: URLSearchParams) => {
    if (page > 1) params.set("page", String(page));
    if (limit !== DEFAULT_LIMIT) params.set("limit", String(limit));
    if (debouncedSearch) params.set("search", debouncedSearch);
  };

  // URL sync — chỉ chạy khi không có hook con override
  useEffect(() => {
    if (skipUrlSync) return;

    const params = new URLSearchParams();
    applyBaseParams(params);

    const next = params.toString();
    if (next !== searchParams.toString()) {
      router.replace(next ? `${pathname}?${next}` : pathname, {
        scroll: false,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, limit, page, pathname, skipUrlSync]);

  return {
    page,
    limit,
    search,
    debouncedSearch,
    setPage,
    setLimit,
    setSearch,
    applyBaseParams,
    reset,
    baseQuery: {
      page,
      limit,
      search: debouncedSearch || undefined,
    },
  };
}
