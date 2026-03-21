"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { TestSkill } from "@/types/test";
import type { SortOrder } from "@/types/pagination";
import { useUrlFilters } from "@/hooks/use-url-filters";

export const ALL = "ALL" as const;
type All = typeof ALL;

export type TestSkillFilter = TestSkill | All;
export type TestStatusFilter = "PUBLISHED" | "DRAFT" | All;

// Các trường được phép sort — thêm vào đây khi cần
export type TestSortField = "title" | "createdAt";

function isTestSkill(v: string | null): v is TestSkill {
  return v !== null && Object.values(TestSkill).includes(v as TestSkill);
}
function isTestSortField(v: string | null): v is TestSortField {
  return v !== null && ["title", "createdAt"].includes(v);
}

export function useTestQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const base = useUrlFilters({ skipUrlSync: true });

  // ── Filter state ──────────────────────────────────────────────────────────
  const [skill, setSkillRaw] = useState<TestSkillFilter>(() =>
    isTestSkill(searchParams.get("skill"))
      ? (searchParams.get("skill") as TestSkill)
      : ALL,
  );
  const [status, setStatusRaw] = useState<TestStatusFilter>(() => {
    const s = searchParams.get("status");
    return s === "PUBLISHED" || s === "DRAFT" ? s : ALL;
  });

  // ── Sort state ────────────────────────────────────────────────────────────
  const [sortBy, setSortByRaw] = useState<TestSortField | undefined>(() =>
    isTestSortField(searchParams.get("sortBy"))
      ? (searchParams.get("sortBy") as TestSortField)
      : undefined,
  );
  const [sortOrder, setSortOrderRaw] = useState<SortOrder | undefined>(() => {
    const o = searchParams.get("sortOrder");
    return o === "asc" || o === "desc" ? o : undefined;
  });

  // ── Setters ───────────────────────────────────────────────────────────────
  const setSkill = (v: TestSkillFilter) => {
    setSkillRaw(v);
    base.setPage(1);
  };
  const setStatus = (v: TestStatusFilter) => {
    setStatusRaw(v);
    base.setPage(1);
  };

  /**
   * handleSort — toggle logic:
   *   không active        → sortBy=field, sortOrder=asc
   *   active + asc        → sortOrder=desc
   *   active + desc       → xoá sort (undefined)
   */
  const handleSort = (field: string) => {
    const f = field as TestSortField;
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
    setSkillRaw(ALL);
    setStatusRaw(ALL);
    setSortByRaw(undefined);
    setSortOrderRaw(undefined);
  };

  // ── URL sync (base + extra, 1 effect duy nhất) ────────────────────────────
  useEffect(() => {
    const params = new URLSearchParams();
    base.applyBaseParams(params);

    if (skill !== ALL) params.set("skill", skill);
    if (status !== ALL) params.set("status", status);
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
    skill,
    status,
    sortBy,
    sortOrder,
    pathname,
  ]);

  const query = {
    page: base.page,
    limit: base.limit,
    search: base.debouncedSearch || undefined,
    skill: skill !== ALL ? skill : undefined,
    isPublished: status !== ALL ? status === "PUBLISHED" : undefined,
    sortBy: sortBy,
    sortOrder: sortOrder,
  };

  return {
    filters: {
      search: base.search,
      page: base.page,
      limit: base.limit,
      skill,
      status,
      sortBy,
      sortOrder,
    },
    setters: {
      setSearch: base.setSearch,
      setPage: base.setPage,
      setLimit: base.setLimit,
      setSkill,
      setStatus,
      handleSort,
    },
    query,
    reset,
  };
}
