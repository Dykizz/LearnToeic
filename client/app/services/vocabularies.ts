import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { http } from "@/lib/http";
import { IPaginatedResponse, IPaginationQuery } from "@/app/types/pagination";
import {
  ICreateVocabularySetPayload,
  IVocabularySet,
  IVocabularySetDetail,
} from "@/app/types/vocabularies";

const BASE = "/vocabularies";

export const vocabularySetKeys = {
  all: ["vocabulary-sets"] as const,
  public: (query?: IPaginationQuery) =>
    [...vocabularySetKeys.all, "public", query] as const,
  mine: (query?: IPaginationQuery) =>
    [...vocabularySetKeys.all, "mine", query] as const,
  saved: (query?: IPaginationQuery) =>
    [...vocabularySetKeys.all, "saved", query] as const,
  detail: (id: number) => [...vocabularySetKeys.all, "detail", id] as const,
};

const vocabularySetApi = {
  getPublicSets: (query?: IPaginationQuery) =>
    http.get<IPaginatedResponse<IVocabularySet>>(BASE, { params: query }),

  getMySets: (query?: IPaginationQuery) =>
    http.get<IPaginatedResponse<IVocabularySet>>(`${BASE}/my`, {
      params: query,
    }),

  getSavedSets: (query?: IPaginationQuery) =>
    http.get<IPaginatedResponse<IVocabularySet>>(`${BASE}/saved`, {
      params: query,
    }),

  getSetById: (id: number) => http.get<IVocabularySetDetail>(`${BASE}/${id}`),

  createSet: (payload: ICreateVocabularySetPayload) =>
    http.post<IVocabularySet>(BASE, payload, {
      showToast: true,
      successMessage: "Tạo bộ từ vựng thành công",
    }),
};

export const usePublicVocabularySets = (query?: IPaginationQuery) =>
  useQuery({
    queryKey: vocabularySetKeys.public(query),
    queryFn: () => vocabularySetApi.getPublicSets(query),
  });

export const useMyVocabularySets = (query?: IPaginationQuery) =>
  useQuery({
    queryKey: vocabularySetKeys.mine(query),
    queryFn: () => vocabularySetApi.getMySets(query),
  });

export const useSavedVocabularySets = (query?: IPaginationQuery) =>
  useQuery({
    queryKey: vocabularySetKeys.saved(query),
    queryFn: () => vocabularySetApi.getSavedSets(query),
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
