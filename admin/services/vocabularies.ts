import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { http } from "@/lib/http";
import { IPaginatedResponse, IPaginationQuery } from "@/types/pagination";
import {
  IAdminCreateVocabularySetPayload,
  ICreateVocabularySetPayload,
  IGetVocabularySetsQuery,
  IUpdateVocabularySetPayload,
  IVocabularySet,
  IVocabularySetDetail,
  IVocabularySetStats,
} from "@/types/vocabularies";
const BASE = "/vocabularies";

export const vocabularySetKeys = {
  all: ["vocabulary-sets"] as const,
  list: (query?: IGetVocabularySetsQuery) =>
    [...vocabularySetKeys.all, "list", query] as const,
  mine: (query?: IPaginationQuery) =>
    [...vocabularySetKeys.all, "mine", query] as const,
  detail: (id: number) => [...vocabularySetKeys.all, "detail", id] as const,
  stats: () => [...vocabularySetKeys.all, "stats"] as const,
};

const vocabularySetApi = {
  getSets: (query?: IGetVocabularySetsQuery) =>
    http.get<IPaginatedResponse<IVocabularySet>>(BASE, { params: query }),

  getMySets: (query?: IPaginationQuery) =>
    http.get<IPaginatedResponse<IVocabularySet>>(`${BASE}/my`, {
      params: query,
    }),

  getSetById: (id: number) => http.get<IVocabularySetDetail>(`${BASE}/${id}`),

  createSet: (payload: ICreateVocabularySetPayload) =>
    http.post<IVocabularySet>(BASE, payload, {
      showToast: true,
      successMessage: "Tạo bộ từ vựng thành công",
    }),
  getStats: () => http.get<IVocabularySetStats>(`${BASE}/stats`),
  adminCreateSet: (payload: IAdminCreateVocabularySetPayload) =>
    http.post<IVocabularySet>(BASE, payload, {
      showToast: true,
      successMessage: "Tạo bộ từ vựng thành công",
    }),

  updateSet: (id: number, payload: IUpdateVocabularySetPayload) =>
    http.patch<IVocabularySet>(`${BASE}/${id}`, payload, {
      showToast: true,
      successMessage: "Cập nhật bộ từ vựng thành công",
    }),

  deleteSet: (id: number) =>
    http.delete(`${BASE}/${id}`, {
      showToast: true,
      successMessage: "Đã xóa bộ từ vựng",
    }),
};
export const useVocabularySets = (query?: IGetVocabularySetsQuery) =>
  useQuery({
    queryKey: vocabularySetKeys.list(query),
    queryFn: () => vocabularySetApi.getSets(query),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
  });

export const useMyVocabularySets = (query?: IPaginationQuery) =>
  useQuery({
    queryKey: vocabularySetKeys.mine(query),
    queryFn: () => vocabularySetApi.getMySets(query),
  });

export const useVocabularySetDetail = (id: number) =>
  useQuery({
    queryKey: vocabularySetKeys.detail(id),
    queryFn: () => vocabularySetApi.getSetById(id),
    enabled: !!id,
  });

export const useAdminCreateVocabularySet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: IAdminCreateVocabularySetPayload) =>
      vocabularySetApi.adminCreateSet(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.all });
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.stats() });
    },
  });
};

export const useCreateVocabularySet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ICreateVocabularySetPayload) =>
      vocabularySetApi.createSet(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.all });
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.mine() });
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.stats() });
    },
  });
};

export const useUpdateVocabularySet = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: IUpdateVocabularySetPayload) =>
      vocabularySetApi.updateSet(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.all });
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.mine() });
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.stats() });
    },
  });
};

export const useDeleteVocabularySet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => vocabularySetApi.deleteSet(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.all });
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.mine() });
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.stats() });
    },
  });
};

export const useVocabularySetStats = () =>
  useQuery({
    queryKey: vocabularySetKeys.stats(),
    queryFn: () => vocabularySetApi.getStats(),
    staleTime: 60_000,
  });
