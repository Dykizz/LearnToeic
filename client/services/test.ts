import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { http } from "@/lib/http";
import { IPaginatedResponse } from "@/types/pagination";
import {
  ICreateTestPayload,
  IGetTestsQuery,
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

  createTest: (payload: ICreateTestPayload) =>
    http.post<ITestBase>(BASE, payload, {
      showToast: true,
      successMessage: "Tạo bài test thành công",
    }),
};

export const useTests = (query?: IGetTestsQuery) =>
  useQuery({
    queryKey: testKeys.list(query),
    queryFn: () => testApi.getTests(query),
  });

export const useTestDetail = (slug: string) =>
  useQuery({
    queryKey: testKeys.detail(slug),
    queryFn: () => testApi.getTestBySlug(slug),
    enabled: !!slug,
  });

export const useCreateTest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ICreateTestPayload) => testApi.createTest(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: testKeys.all });
    },
  });
};
