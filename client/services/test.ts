import { useQuery } from "@tanstack/react-query";
import { http } from "@/lib/http";
import { IPaginatedResponse } from "@/types/pagination";
import {
  IGetPracticeTestQuery,
  IGetTestsQuery,
  IPracticeTest,
  ITestBase,
  ITestDetail,
} from "@/types/test";

const BASE = "/tests";

export const testKeys = {
  all: ["tests"] as const,
  list: (query?: IGetTestsQuery) => [...testKeys.all, "list", query] as const,
  detail: (slug: string) => [...testKeys.all, "detail", slug] as const,
};

const testApi = {
  getTests: (query?: IGetTestsQuery) =>
    http.get<IPaginatedResponse<ITestBase>>(BASE, { params: query }),

  getTestBySlug: (slug: string) => http.get<ITestDetail>(`${BASE}/${slug}`),
};

export const useTests = (query?: IGetTestsQuery) =>
  useQuery({
    queryKey: testKeys.list(query),
    queryFn: () => testApi.getTests(query),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
  });

export const useTestDetail = (slug: string) =>
  useQuery({
    queryKey: testKeys.detail(slug),
    queryFn: () => testApi.getTestBySlug(slug),
    enabled: !!slug,
  });

async function fetchPracticeTest(
  slug: string,
  query?: IGetPracticeTestQuery,
): Promise<IPracticeTest> {
  const params = new URLSearchParams();

  if (query?.parts?.length) {
    params.set("parts", query.parts.join(","));
  }

  return await http.get<IPracticeTest>(`/tests/${slug}/practice`, { params });
}

export function usePracticeTest(
  slug: string | null,
  query?: IGetPracticeTestQuery,
) {
  return useQuery({
    queryKey: ["practice-test", slug, query?.parts],
    queryFn: () => fetchPracticeTest(slug!, query),
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000, // 5 phút — đề thi không đổi thường xuyên
  });
}
