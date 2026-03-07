import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { http } from "@/lib/http";
import { IPaginatedResponse, IPaginationQuery } from "@/types/pagination";
import {
  ICreateVocabularySetPayload,
  IUpdateVocabularySetPayload,
  IVocabularySet,
  IVocabularySetDetail,
} from "@/types/vocabularies";

const BASE = "/vocabularies";

export const vocabularySetKeys = {
  all: ["vocabulary-sets"] as const,
  mine: (query?: IPaginationQuery) =>
    [...vocabularySetKeys.all, "mine", query] as const,
  detail: (id: number) => [...vocabularySetKeys.all, "detail", id] as const,
};

const vocabularySetApi = {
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

export const useCreateVocabularySet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ICreateVocabularySetPayload) =>
      vocabularySetApi.createSet(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.all });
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
    },
  });
};

export const useDeleteVocabularySet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => vocabularySetApi.deleteSet(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularySetKeys.all });
    },
  });
};
