import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { http } from "@/lib/http";
import {
  IMySetProgress,
  ILearningCard,
  IMarkAsLearnedPayload,
  IReviewCard,
  ISubmitReviewPayload,
  ITodayOverview,
} from "@/types/learn-vocabulary";
import { IPaginatedResponse, IPaginationQuery } from "@/types/pagination";
import { IVocabulary } from "@/types/vocabularies";

const BASE = "/learn-vocabularies";

export const learnVocabKeys = {
  all: ["learn-vocabularies"] as const,
  overview: () => [...learnVocabKeys.all, "overview"] as const,
  learning: (setId?: number) =>
    [...learnVocabKeys.all, "learning", setId] as const,
  learningAll: () => [...learnVocabKeys.all, "learning"] as const,
  reviewToday: () => [...learnVocabKeys.all, "review", "today"] as const,
  distractorPool: (excludeIds: number[]) =>
    [...learnVocabKeys.all, "review", "distractor-pool", excludeIds] as const,
  mySets: (query?: IPaginationQuery) =>
    [...learnVocabKeys.all, "my-sets", query] as const,
};

const learnVocabApi = {
  getOverview: () => http.get<ITodayOverview>(`${BASE}/overview`),

  getLearningWords: (setId?: number) =>
    http.get<ILearningCard[]>(`${BASE}/learning`, {
      params: setId ? { setId } : undefined,
    }),

  getReviewToday: () => http.get<IReviewCard[]>(`${BASE}/review/today`),

  getDistractorPool: (excludeIds: number[]) =>
    http.get<IVocabulary[]>(`${BASE}/review/distractor-pool`, {
      params:
        excludeIds.length > 0 ? { exclude: excludeIds.join(",") } : undefined,
    }),

  getMySets: (query?: IPaginationQuery) =>
    http.get<IPaginatedResponse<IMySetProgress>>(`${BASE}/my-sets`, {
      params: query,
    }),

  // PATCH cập nhật mục tiêu học từ mới mỗi ngày
  updateDailyGoal: (dailyGoal: number) =>
    http.patch(
      `${BASE}/settings/daily-goal`,
      { dailyGoal },
      {
        showToast: true,
      },
    ),

  // PATCH xác nhận từ đã học thuộc (LEARNING → REVIEWING)
  markAsLearned: (payload: IMarkAsLearnedPayload) =>
    http.patch<IReviewCard>(`${BASE}/mark-learned`, payload),

  // PATCH ghi nhận kết quả ôn tập (đúng / sai)
  submitReview: (payload: ISubmitReviewPayload) =>
    http.patch<IReviewCard>(`${BASE}/review`, payload),
};

export const useTodayOverview = () =>
  useQuery({
    queryKey: learnVocabKeys.overview(),
    queryFn: learnVocabApi.getOverview,
  });

export const useLearningWords = (setId?: number) =>
  useQuery({
    queryKey: learnVocabKeys.learning(setId),
    queryFn: () => learnVocabApi.getLearningWords(setId),
  });

export const useReviewToday = () =>
  useQuery({
    queryKey: learnVocabKeys.reviewToday(),
    queryFn: learnVocabApi.getReviewToday,
  });

export const useDistractorPool = (excludeIds: number[]) =>
  useQuery({
    queryKey: learnVocabKeys.distractorPool(excludeIds),
    queryFn: () => learnVocabApi.getDistractorPool(excludeIds),
    enabled: excludeIds.length > 0,
    staleTime: 5 * 60 * 1000,
  });

export const useMarkAsLearned = () => {
  return useMutation({
    mutationFn: (payload: IMarkAsLearnedPayload) =>
      learnVocabApi.markAsLearned(payload),
  });
};

export const useFinishLearningSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => http.post(`${BASE}/finish-session`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learnVocabKeys.learningAll() });
      queryClient.invalidateQueries({ queryKey: learnVocabKeys.reviewToday() });
      queryClient.invalidateQueries({ queryKey: learnVocabKeys.overview() });
    },
  });
};

export const useSubmitReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ISubmitReviewPayload) =>
      learnVocabApi.submitReview(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learnVocabKeys.reviewToday() });
      queryClient.invalidateQueries({ queryKey: learnVocabKeys.overview() });
    },
  });
};

export const useUpdateDailyGoal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dailyGoal: number) => learnVocabApi.updateDailyGoal(dailyGoal),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learnVocabKeys.overview() });
      queryClient.invalidateQueries({ queryKey: learnVocabKeys.learningAll() });
    },
  });
};

export const useMySets = (query?: IPaginationQuery) =>
  useQuery({
    queryKey: learnVocabKeys.mySets(query),
    queryFn: () => learnVocabApi.getMySets(query),
  });
