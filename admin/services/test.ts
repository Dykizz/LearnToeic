import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { http } from "@/lib/http";
import { IPaginatedResponse } from "@/types/pagination";
import {
  ICreateTestPayload,
  IGetTestsQuery,
  ITestBase,
  ITestDetail,
  IUpdateTestPayload,
} from "@/types/test";

const BASE = "/tests";

export const testKeys = {
  all: ["tests"] as const,
  list: (query?: IGetTestsQuery) => [...testKeys.all, "list", query] as const,
  detail: (slug: string) => [...testKeys.all, "detail", slug] as const,
  detailById: (id: number) => [...testKeys.all, "detail", id] as const,
};

const testApi = {
  getTests: (query?: IGetTestsQuery) =>
    http.get<IPaginatedResponse<ITestBase>>(BASE, { params: query }),

  getTestBySlug: (slug: string) => http.get<ITestDetail>(`${BASE}/${slug}`),

  getTestById: (id: number) => http.get<ITestDetail>(`${BASE}/id/${id}`),

  createTest: (payload: ICreateTestPayload) =>
    http.post<ITestBase>(BASE, payload, {
      showToast: true,
      successMessage: `Tạo bài ${payload.title} thành công`,
    }),

  updateTest: (id: number, payload: IUpdateTestPayload) =>
    http.patch<ITestDetail>(`${BASE}/${id}`, payload, {
      showToast: true,
      successMessage: `Cập nhật bài ${payload.title} thành công`,
    }),
};

// ─── Hooks ───────────────────────────────────────────────────────────────────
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

export const useTestDetailById = (id: number) =>
  useQuery({
    queryKey: testKeys.detailById(id),
    queryFn: () => testApi.getTestById(id),
    enabled: !!id,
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

export const useUpdateTest = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: IUpdateTestPayload) =>
      testApi.updateTest(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: testKeys.all });
    },
  });
};
